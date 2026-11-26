// Exam technique and preparation method. Draws on UAT-UK's guidance, the official Notes on Logic
// and Proof, published conversion tables, and advice from recent high scorers.
const first = (tab, target) => tab.findIndex((v) => v >= target);

export function strategyHTML(CONV, LINKS) {
  const years = Object.keys(CONV);
  const rows = years.map((y) => `<tr><th scope="row">${y}</th>${[4.5, 6.0, 7.0, 8.0, 9.0].map((t) => `<td>${first(CONV[y], t)}</td>`).join('')}</tr>`).join('');
  return `
  <header><h1>How to beat the TMUA</h1><p class="lede">The test rewards speed at spotting the right technique. Everything below is about getting there.</p></header>

  <nav class="toc sheet" aria-label="On this page"><ol>
    <li><a href="#s-score">How the score works</a></li>
    <li><a href="#s-time">Timing in the exam</a></li>
    <li><a href="#s-short">Five shortcuts</a></li>
    <li><a href="#s-p2">Paper 2 method</a></li>
    <li><a href="#s-prac">How to practise</a></li>
    <li><a href="#s-day">Test day</a></li>
    <li><a href="#s-links">Official resources</a></li>
  </ol></nav>

  <section class="sheet prose" id="s-score">
    <h2>How the score works</h2>
    <p>Two papers of 20 multiple-choice questions, 75 minutes each, no calculator. Each right answer is one mark, and wrong answers cost nothing. Your raw mark out of 40 becomes one score from 1.0 to 9.0. The scale is set so a typical candidate scores about 4.5 and roughly 10% score above 7.0.</p>
    <p>Here's how many marks out of 40 each score needed in the years official tables were published:</p>
    <div class="table-wrap"><table class="conv"><thead><tr><th scope="col">Year</th><th scope="col">4.5</th><th scope="col">6.0</th><th scope="col">7.0</th><th scope="col">8.0</th><th scope="col">9.0</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p>Two things follow. First, around half marks is already a strong score, so <strong>accuracy on the questions you attempt matters more than finishing</strong>. Second, a 9.0 needed 38 of 40 in recent years. That's close to a perfect test, and nobody can promise it. What practice can do is move you up this table reliably.</p>
    <p class="muted small">UAT-UK has published no conversion table since taking over the test in 2024, so the current scale may differ a little. UAT-UK's technical report puts the standard error of measurement at about 0.6 on the 1.0–9.0 scale, so any single result is a little noisy.</p>
  </section>

  <section class="sheet prose" id="s-time">
    <h2>Timing in the exam</h2>
    <ul>
      <li><strong>3 minutes 45 seconds per question</strong> on average. Some take 40 seconds; some take 6 minutes. Don't let one question eat three others.</li>
      <li><strong>Two passes.</strong> First pass: answer everything you can see a route for, and flag the rest after about 4 minutes of no progress. Second pass: return to the flags with the time left.</li>
      <li><strong>Never leave a blank.</strong> With five to eight options and no penalty, a guess is worth a mark in expectation. With 2 minutes left, fill every blank.</li>
      <li><strong>Questions aren't strictly in difficulty order.</strong> A late question can be quick. Skim all 20 if you're stuck early.</li>
    </ul>
  </section>

  <section class="sheet prose" id="s-short">
    <h2>Five shortcuts to try before long working</h2>
    <p>You get no extra marks for doing it the long way. Before you start pages of algebra, run this checklist:</p>
    <ol class="steps">
      <li><strong>Can I plug the answers in?</strong> If the options are values, test them. Two or three substitutions often take 20 seconds. The answers are information: use them.</li>
      <li><strong>Can I find a counterexample?</strong> A "for all" claim dies with one case. Try $x$ very small, very large, $0$, $1$, $-1$ and $\tfrac12$.</li>
      <li><strong>Can I estimate it?</strong> If the options are $0.04, 0.4, 4, 40, 400$, round everything: $19.8\times2.1\div9.9\approx4$. Only one answer is sensible.</li>
      <li><strong>Can I draw it?</strong> "How many solutions of $f(x)=3$?" means "how many times does $y=f(x)$ cross $y=3$?" Sometimes the graph is the shortcut.</li>
      <li><strong>Can I work backwards?</strong> Look at the options and ask what would have to be true for each one. Working back from the answer can expose the route far faster than starting from scratch.</li>
    </ol>
  </section>

  <section class="sheet prose" id="s-p2">
    <h2>Paper 2 method</h2>
    <ul>
      <li><strong>Translate words into arrows first.</strong> "Only if" means "then". "Sufficient" means the condition implies the statement; "necessary" means the statement implies the condition. Write it down every time.</li>
      <li><strong>"Which of I, II, III are true?"</strong> Decide each statement on its own, ideally with one example or counterexample, then find the matching letter. Remember a statement and its contrapositive are always both true or both false.</li>
      <li><strong>"Where is the error?"</strong> Check each line for division by something that could be zero, squaring, square roots, multiplying an inequality by something negative, and $\sin A=\sin B\Rightarrow A=B$. Plugging a number into the argument often shows the first false line.</li>
      <li><strong>Read the official Notes on Logic and Proof</strong> once properly, then use the Paper 2 units here to drill the vocabulary until it's automatic.</li>
    </ul>
  </section>

  <section class="sheet prose" id="s-prac">
    <h2>How to practise</h2>
    <p>This is the method that recent high scorers describe and the learning research supports.</p>
    <ol class="steps">
      <li><strong>Learn the content first, untimed.</strong> Staring at a question until you find the method is how techniques stick. If you start timed practice too early you'll just skip questions and run out of time.</li>
      <li><strong>Track every paper question by question.</strong> Green for right, yellow for right but unsure or slow, red for wrong. The Tracker page does this for you. The colours show your weak spots, not your feelings.</li>
      <li><strong>Log every mistake and every new trick.</strong> The TMUA is a pattern-recognition test. The aim is to have seen so many question types that you recognise each one instantly.</li>
      <li><strong>Use the older papers for learning.</strong> If you want a high score on recent papers, you should be scoring very highly on pre-2020 papers first, because they're relatively easier. Save 2020+ for timed practice.</li>
      <li><strong>Then exam conditions.</strong> At this stage, timed papers are about getting used to working by hand beside a screen, the Pearson VUE interface and time management, not learning new techniques.</li>
      <li><strong>Review on a schedule.</strong> Questions you miss come back after 1, 3, 7, 14 and 30 days. Retrieval spaced out over time beats rereading by a long way.</li>
      <li><strong>Mix topics.</strong> Interleaving Paper 1 and Paper 2 units trains you to choose the method, which is exactly what the exam tests.</li>
    </ol>
    <p><strong>If your test is weeks away:</strong> one or two papers a day plus your review queue. <strong>If it's months away:</strong> a unit or a paper most days is plenty; consistency beats cramming.</p>
  </section>

  <section class="sheet prose" id="s-day">
    <h2>Test day</h2>
    <ul>
      <li>The test is on computer at a Pearson VUE centre. Sit the official practice tests in that interface beforehand so nothing about it surprises you.</li>
      <li>Bring the ID your booking confirmation asks for, and arrive early.</li>
      <li>No calculator. Practise all your papers without one.</li>
      <li>The night before: no new papers. Read your tricks notebook, then sleep.</li>
    </ul>
  </section>

  <section class="sheet prose" id="s-links">
    <h2>Official resources</h2>
    <ul class="links">${LINKS.map((l) => `<li><a href="${l.url}" target="_blank" rel="noopener">${l.title}</a><span class="muted small">${l.note}</span></li>`).join('')}</ul>
  </section>`;
}
