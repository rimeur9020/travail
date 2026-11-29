// Quiz réutilisable pour les matières « de contenu » (histoire, géo, bio…).
// La page définit window.QUIZ = { niveaux: [ { titre, questions: [...] } ] } puis charge ce script,
// avec un <div id="quiz"></div>.
//
// Types de questions :
//  { type: "qcm",   q: "…", choix: ["a", "b", "c"], r: 0, c: "explication" }
//  { type: "texte", q: "…", ok: ["regex1", "regex2"], rep: "bonne réponse affichée", c: "…" }
//       (comparaison sans majuscules ni accents ; il suffit qu'UNE regex corresponde)
//  { type: "ordre", q: "…", items: ["1er", "2e", …] (dans le BON ordre), c: "…" }
//  { type: "tri",   q: "…", cats: ["A", "B"], items: [["élément", 0], ["élément", 1]], c: "…" }
(function () {
  const Q = window.QUIZ || { niveaux: [] };
  const racine = document.getElementById("quiz");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const simple = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, "'").replace(/\s+/g, " ").trim();
  const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const resultats = {};
  let total = 0;
  const html = [`<div class="score"><span id="q-score"></span><div class="bar"><div id="q-bar"></div></div><button class="secondaire" id="q-reset">Recommencer</button></div>`];

  Q.niveaux.forEach((niv, ni) => {
    html.push(`<h2 class="niveau">${esc(niv.titre)}</h2>`);
    niv.questions.forEach((x, qi) => {
      const id = `q${ni}-${qi}`; total++;
      let corps = "";
      if (x.type === "qcm") {
        corps = `<div class="choix">${x.choix.map((c, k) => `<label><input type="radio" name="${id}" value="${k}"> ${c}</label>`).join("")}</div>`;
      } else if (x.type === "texte") {
        corps = `<input type="text" class="rep" autocomplete="off" placeholder="ta réponse…">`;
      } else if (x.type === "ordre") {
        const m = melange(x.items.map((t, k) => [t, k]));
        corps = `<ol class="ordre">${m.map(([t, k]) => `<li data-k="${k}"><span>${t}</span><span class="fl"><button type="button" class="haut" aria-label="monter">↑</button><button type="button" class="bas" aria-label="descendre">↓</button></span></li>`).join("")}</ol>`;
      } else if (x.type === "tri") {
        corps = `<div class="tri">${melange(x.items.map((it, k) => [it, k])).map(([[t], k]) => `<div class="tri-l"><span>${t}</span><select data-k="${k}"><option value="">— choisis —</option>${x.cats.map((c, ci) => `<option value="${ci}">${esc(c)}</option>`).join("")}</select></div>`).join("")}</div>`;
      }
      html.push(`<div class="exo" id="${id}" data-n="${ni}" data-q="${qi}"><h3>${ni + 1}.${qi + 1}</h3><p class="enonce">${x.q}</p>${corps}
        <div class="part"><button type="button" class="verif">Vérifier</button><span class="res"></span></div>
        <details><summary>✅ Correction</summary><p>${x.rep ? `<b>${x.rep}</b><br>` : ""}${x.c || ""}</p></details></div>`);
    });
  });
  racine.innerHTML = html.join("");

  function maj() {
    const n = Object.values(resultats).filter(Boolean).length;
    document.getElementById("q-score").textContent = `${n} / ${total} juste${n > 1 ? "s" : ""}`;
    document.getElementById("q-bar").style.width = (100 * n / total) + "%";
  }

  racine.addEventListener("click", e => {
    const li = e.target.closest(".ordre li");
    if (li && e.target.classList.contains("haut") && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling);
    if (li && e.target.classList.contains("bas") && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li);
    if (!e.target.classList.contains("verif")) return;
    const bloc = e.target.closest(".exo");
    const x = Q.niveaux[+bloc.dataset.n].questions[+bloc.dataset.q];
    let ok = false, vide = false;
    if (x.type === "qcm") {
      const sel = bloc.querySelector("input:checked");
      if (!sel) vide = true; else ok = +sel.value === x.r;
    } else if (x.type === "texte") {
      const v = simple(bloc.querySelector(".rep").value);
      if (!v) vide = true; else ok = x.ok.some(r => new RegExp(r, "i").test(v));
    } else if (x.type === "ordre") {
      const lis = [...bloc.querySelectorAll(".ordre li")];
      ok = lis.every((l, i) => +l.dataset.k === i);
      lis.forEach((l, i) => l.className = +l.dataset.k === i ? "bien" : "mal");
    } else if (x.type === "tri") {
      const sels = [...bloc.querySelectorAll("select")];
      if (sels.some(s => s.value === "")) vide = true;
      else {
        ok = sels.every(s => +s.value === x.items[+s.dataset.k][1]);
        sels.forEach(s => s.parentNode.className = "tri-l " + (+s.value === x.items[+s.dataset.k][1] ? "bien" : "mal"));
      }
    }
    const res = bloc.querySelector(".res");
    if (vide) { res.textContent = "Réponds d'abord 🙂"; res.className = "res"; return; }
    res.textContent = ok ? "✔ Juste !" : "✘ Pas encore : réessaie ou regarde la correction";
    res.className = "res " + (ok ? "ok" : "ko");
    resultats[bloc.id] = ok; maj();
  });
  document.getElementById("q-reset").onclick = () => location.reload();
  maj();
})();
