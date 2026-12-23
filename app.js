(function () {
  'use strict';
  var C = window.PhilosophyCompass;
  var LABELS = ['전혀 아니다', '아니다', '보통이다', '그렇다', '매우 그렇다'];
  var answers = new Array(C.QUESTIONS.length).fill(null);
  var qEl = document.getElementById('questions');

  C.QUESTIONS.forEach(function (q, i) {
    var div = document.createElement('div'); div.className = 'q';
    var p = document.createElement('p'); p.textContent = (i + 1) + '. ' + q.text; div.appendChild(p);
    var opts = document.createElement('div'); opts.className = 'opts';
    LABELS.forEach(function (label, j) {
      var lab = document.createElement('label');
      var input = document.createElement('input');
      input.type = 'radio'; input.name = 'q' + i; input.value = j - 2;
      input.addEventListener('change', function () { answers[i] = j - 2; updateProgress(); });
      lab.appendChild(input); lab.appendChild(document.createTextNode(label));
      opts.appendChild(lab);
    });
    div.appendChild(opts); qEl.appendChild(div);
  });

  function updateProgress() {
    var done = answers.filter(function (a) { return a !== null; }).length;
    document.getElementById('bar').style.width = (done / answers.length * 100) + '%';
    document.getElementById('progressText').textContent = done + ' / ' + answers.length + ' 문항 응답';
  }
  updateProgress();

  var lastText = '';
  document.getElementById('submitBtn').addEventListener('click', function () {
    var missing = answers.filter(function (a) { return a === null; }).length;
    if (missing > 0) {
      document.getElementById('warn').textContent = '아직 ' + missing + '문항이 남았어요. 모두 답하면 결과가 더 정확해집니다.';
      return;
    }
    document.getElementById('warn').textContent = '';
    render(C.scoreAnswers(answers));
  });

  function render(scores) {
    var arch = C.archetype(scores);
    var trads = C.traditionAffinities(scores);
    var infl = C.influenceProfile(scores);
    document.getElementById('archName').textContent = arch.ko;
    document.getElementById('codeLine').textContent = C.code(scores);
    document.getElementById('archDesc').textContent = arch.desc;

    var axesEl = document.getElementById('axes'); axesEl.innerHTML = '';
    C.AXES.forEach(function (a) {
      var v = scores[a.id];
      var div = document.createElement('div'); div.className = 'axis';
      div.innerHTML = '<div class="labels"><span>' + a.neg + '</span><strong>' + a.ko +
        ' (' + (v >= 0 ? '+' : '') + v + ')</strong><span>' + a.pos + '</span></div>' +
        '<div class="track"><div class="dot" style="left:' + ((v + 100) / 2) + '%"></div></div>' +
        '<div class="note">' + (v >= 0 ? a.posDesc : a.negDesc) + '</div>';
      axesEl.appendChild(div);
    });

    var tEl = document.getElementById('traditions'); tEl.innerHTML = '';
    trads.forEach(function (t) {
      var div = document.createElement('div'); div.className = 'trad';
      div.innerHTML = '<div class="name">' + t.ko + '<small>' + t.desc + '</small></div>' +
        '<div class="bar"><div class="fill" style="width:' + t.affinity + '%"></div></div>' +
        '<div class="pct">' + t.affinity + '%</div>';
      tEl.appendChild(div);
    });

    fillList('give', [arch.give].concat(infl.give));
    fillList('receive', [arch.receive].concat(infl.receive));
    document.getElementById('strength').textContent = '강점: ' + arch.strength;
    document.getElementById('blind').textContent = '사각지대: ' + arch.blind;
    drawRadar(scores);

    lastText = '🧭 철학적 사고 나침반 결과\n' + arch.ko + ' (' + C.code(scores) + ')\n' + arch.desc +
      '\n가까운 렌즈: ' + trads.slice(0, 3).map(function (t) { return t.ko + ' ' + t.affinity + '%'; }).join(', ') +
      '\n주는 영향: ' + arch.give + '\n받는 영향: ' + arch.receive +
      '\n강점: ' + arch.strength + ' / 사각지대: ' + arch.blind;

    var r = document.getElementById('result'); r.hidden = false;
    r.scrollIntoView({ behavior: 'smooth' });
  }

  function fillList(id, items) {
    var ul = document.getElementById(id); ul.innerHTML = '';
    items.slice(0, 3).forEach(function (t) {
      var li = document.createElement('li'); li.textContent = t; ul.appendChild(li);
    });
  }

  function drawRadar(scores) {
    var cv = document.getElementById('radar'), ctx = cv.getContext('2d');
    var cx = 180, cy = 180, R = 120;
    ctx.clearRect(0, 0, 360, 360);
    ctx.strokeStyle = '#d8cdb4'; ctx.fillStyle = '#6f675a'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
    [0.33, 0.66, 1].forEach(function (f) {
      ctx.beginPath();
      C.AXES.forEach(function (_, i) {
        var ang = -Math.PI / 2 + i * Math.PI / 3;
        var x = cx + Math.cos(ang) * R * f, y = cy + Math.sin(ang) * R * f;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.closePath(); ctx.stroke();
    });
    ctx.beginPath();
    C.AXES.forEach(function (a, i) {
      var ang = -Math.PI / 2 + i * Math.PI / 3;
      var v = (scores[a.id] + 100) / 200;
      var x = cx + Math.cos(ang) * R * v, y = cy + Math.sin(ang) * R * v;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      ctx.fillText(a.ko, cx + Math.cos(ang) * (R + 28), cy + Math.sin(ang) * (R + 28) + 4);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(46,94,78,.35)'; ctx.fill();
    ctx.strokeStyle = '#2e5e4e'; ctx.lineWidth = 2; ctx.stroke();
  }

  document.getElementById('copyBtn').addEventListener('click', function () {
    function done() { document.getElementById('copied').textContent = '결과를 복사했어요.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastText).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = lastText;
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
      ta.remove();
    }
  });
  document.getElementById('retryBtn').addEventListener('click', function () { location.reload(); });
})();
