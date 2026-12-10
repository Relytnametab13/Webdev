"use strict";

(() => {
    const statsUrl = "https://www.backend.ufastats.com/web-v1/team-leaders-for-current-season";
    const metricSelect = document.getElementById("ufa-metric");
    const status = document.getElementById("ufa-status");
    const leaderboard = document.getElementById("ufa-leaderboard");

    if (!metricSelect || !status || !leaderboard) {
        throw new Error("The UFA leaderboard page elements are missing.");
    }

    function renderMetric(metrics) {
        const metric = metrics[Number(metricSelect.value)];
        const leaders = metric.leaders.filter((leader) =>
            leader &&
            typeof leader.teamID === "string" &&
            typeof leader.teamName === "string" &&
            Number.isFinite(Number(leader.value))
        );

        if (leaders.length === 0) {
            leaderboard.replaceChildren();
            status.textContent = "No team leaders are available for this statistic.";
            return;
        }

        const maxValue = Math.max(...leaders.map((leader) => Number(leader.value)));
        const rows = leaders.map((leader, index) => {
            const value = Number(leader.value);
            const row = document.createElement("li");
            const rank = document.createElement("span");
            const name = document.createElement("span");
            const track = document.createElement("span");
            const bar = document.createElement("span");
            const score = document.createElement("span");

            row.className = leader.teamID === "shred" ? "is-shred" : "";
            rank.className = "leader-rank";
            rank.textContent = String(index + 1).padStart(2, "0");
            name.className = "leader-name";
            name.textContent = leader.teamID === "shred" ? "Salt Lake Shred" : leader.teamName;
            track.className = "leader-track";
            track.setAttribute("aria-hidden", "true");
            bar.className = "leader-fill";
            bar.style.width = `${maxValue > 0 ? (value / maxValue) * 100 : 0}%`;
            score.className = "leader-value";
            score.textContent = value.toFixed(2);

            track.append(bar);
            row.append(rank, name, track, score);
            return row;
        });

        leaderboard.replaceChildren(...rows);
        const shredIsListed = leaders.some((leader) => leader.teamID === "shred");
        status.textContent = shredIsListed
            ? `Showing the published leaders for ${metric.title}; Salt Lake Shred is highlighted.`
            : `Showing the published leaders for ${metric.title}; Salt Lake Shred is not in this top-five list.`;
    }

    async function loadStats() {
        try {
            const response = await fetch(statsUrl, {
                headers: { Accept: "application/json" },
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error(`UFA stats request failed with status ${response.status}.`);
            }

            const payload = await response.json();
            if (!Array.isArray(payload) || payload.length === 0) {
                throw new Error("The UFA stats service returned no leaderboard data.");
            }

            const metrics = payload.filter((item) =>
                item &&
                typeof item.title === "string" &&
                Array.isArray(item.leaders)
            );

            if (metrics.length === 0) {
                throw new Error("The UFA stats response did not contain usable team leaders.");
            }

            metricSelect.replaceChildren();
            metrics.forEach((metric, index) => {
                const option = document.createElement("option");
                option.value = String(index);
                option.textContent = metric.title;
                metricSelect.append(option);
            });

            metricSelect.disabled = false;
            metricSelect.addEventListener("change", () => renderMetric(metrics));
            renderMetric(metrics);
        } catch (error) {
            console.error("Could not load live UFA stats.", error);
            metricSelect.disabled = true;
            leaderboard.replaceChildren();
            status.textContent = "Live UFA stats could not be loaded. Please use the official UFA stats links below.";
        }
    }

    loadStats();
})();
