(() => {
    const tracker = document.getElementById("word-progress");
    const draft = document.getElementById("thesis-draft");
    const bar = document.getElementById("word-progress-bar");
    const countLabel = document.getElementById("word-progress-count");
    const paceLabel = document.getElementById("word-progress-pace");
    const goal = Number(tracker.dataset.goal);
    const start = Date.parse(tracker.dataset.start);
    const deadline = Date.parse(document.getElementById("thesis-deadline").dateTime);
    const duration = deadline - start;
    const format = new Intl.NumberFormat("en-GB");
    const dailyPace = format.format(Math.round(goal * 86_400_000 / duration));
    const segmenter = new Intl.Segmenter("en", { granularity: "word" });
    // Count the authored draft before refs.js adds citation labels.
    let wordCount = 0;
    for (const { isWordLike } of segmenter.segment(draft.innerText)) {
        if (isWordLike) wordCount++;
    }

    function updatePace() {
        const elapsed = (Date.now() - start) / duration;
        const target = Math.round(goal * Math.max(0, Math.min(1, elapsed)));
        const difference = wordCount - target;
        const direction = difference > 0 ? "ahead of pace" : "behind pace";
        const status = difference === 0
            ? "On pace"
            : `${format.format(Math.abs(difference))} ${Math.abs(difference) === 1 ? "word" : "words"} ${direction}`;
        bar.style.setProperty("--target", `${target / goal * 100}%`);
        bar.toggleAttribute("data-behind", difference < 0);
        bar.toggleAttribute("data-on-pace", difference === 0);
        paceLabel.textContent = `Target by now: ${format.format(target)} words · ${status}`;
    }

    countLabel.textContent = `${format.format(wordCount)} of ${format.format(goal)} words`;
    document.getElementById("word-progress-daily").textContent =
        `Steady pace: about ${dailyPace} words per day`;
    bar.style.setProperty("--written", `${Math.min(wordCount, goal) / goal * 100}%`);
    updatePace();
    tracker.hidden = false;
    setInterval(updatePace, 60_000);
})();
