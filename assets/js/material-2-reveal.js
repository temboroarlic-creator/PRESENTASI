/* Materi 2 only: reveal each bilingual card in two deliberate stages.
   Stage 1: card + Arabic. Stage 2: Indonesian translation (+ related note). */
(function () {
  function collect(slide) {
    const groups = [...slide.querySelectorAll(
      '.quote-panel, .bilingual-card, .bilingual-row, .trait-panel, .retention-col, .hero'
    )];
    const steps = [];

    groups.forEach((el) => {
      let arabic = [...el.querySelectorAll('.dual-ar, .quote-ar, .trait-ar')];
      let indonesian = [...el.querySelectorAll('.dual-id, .quote-id, .trait-id')];
      if (el.classList.contains('hero')) {
        arabic = [...el.querySelectorAll('.title-xl .glow, h2, .quote-ar')];
        indonesian = [...el.querySelectorAll('.title-xl span:not(.glow), .sub')];
      }
      if (!arabic.length || !indonesian.length) return;

      el.classList.add('lesson2-pair');
      el.classList.remove('revealed-ar', 'revealed-id', 'revealed');
      arabic.forEach((node) => node.classList.add('lesson2-ar-part'));
      indonesian.forEach((node) => node.classList.add('lesson2-id-part'));

      if (el.classList.contains('hero')) {
        el.querySelectorAll('.title-xl span:not(.glow), .sub').forEach((node) => {
          node.classList.add('lesson2-id-part');
        });
      }
      if (el.classList.contains('quote-panel')) {
        el.querySelectorAll('.quote-source, .lesson2-note').forEach((node) => {
          node.classList.add('lesson2-id-part');
        });
      }
      if (el.classList.contains('trait-panel')) {
        el.querySelectorAll('.trait-explain').forEach((node) => {
          node.classList.add('lesson2-id-part');
        });
      }

      const sfxType = el.classList.contains('retention-col') ? 'chart' : 'knowledge';
      steps.push({ el, stage: 'ar', sfxType });
      steps.push({ el, stage: 'id', sfxType: 'practice' });
    });
    return steps;
  }

  function show(step) {
    if (!step || !step.el) return;
    if (step.stage === 'ar') {
      step.el.classList.add('revealed-ar');
      // Keep the existing chart animation and bar-growth rules working.
      if (step.el.classList.contains('retention-col')) step.el.classList.add('revealed');
    } else {
      step.el.classList.add('revealed-id');
    }
  }

  function hide(step) {
    if (!step || !step.el) return;
    if (step.stage === 'id') {
      step.el.classList.remove('revealed-id');
    } else {
      step.el.classList.remove('revealed-ar', 'revealed-id', 'revealed');
    }
  }

  function showAll(steps) {
    steps.forEach((step) => {
      if (step.stage === 'ar') show(step);
      else show(step);
    });
  }

  window.Material2Reveal = { collect, show, hide, showAll };
})();
