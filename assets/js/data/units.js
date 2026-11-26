// Curriculum: 16 units covering the TMUA content specification (Paper 1 MM1–MM8 + GCSE M1–M7,
// Paper 2 Arg1–4, Prf1–5, Err1–2). All questions are original, written in TMUA style, and every
// answer was checked symbolically/numerically before publishing.
// Question format: { id, d (1 easy – 3 hard), q, o: [options], a: index of correct option, s: worked solution, f: fast route }

const R = String.raw;

export const UNITS = [
  // ───────────────────────── PAPER 1 ─────────────────────────
  {
    id: 'alg', paper: 1, spec: 'MM1.1–1.5', title: 'Algebra and quadratics',
    short: 'Indices, surds, discriminant, completing the square, inequalities',
    lesson: R`
<p>Almost every TMUA question leans on fast, reliable algebra. This unit is the engine room: get these moves automatic so your thinking time goes on the idea, not the arithmetic.</p>
<h3>Indices and surds</h3>
<ul>
<li>$a^{m}a^{n}=a^{m+n}$, $(a^m)^n=a^{mn}$, $a^{-n}=1/a^n$, $a^{p/q}=(\sqrt[q]{a})^p$.</li>
<li>Write everything as a power of the same prime first: $8^{2/3}=(2^3)^{2/3}=2^2$.</li>
<li>Rationalise with the conjugate: $\dfrac{1}{\sqrt a-\sqrt b}=\dfrac{\sqrt a+\sqrt b}{a-b}$.</li>
</ul>
<h3>Quadratics</h3>
<ul>
<li>Completing the square: $ax^2+bx+c=a\left(x+\frac{b}{2a}\right)^2+c-\frac{b^2}{4a}$. The vertex, the minimum value and the range all drop out of this one form.</li>
<li>Discriminant $\Delta=b^2-4ac$: $\Delta>0$ two real roots, $\Delta=0$ one repeated root, $\Delta<0$ none.</li>
<li>Sum of roots $=-b/a$, product $=c/a$. Often you never need the roots themselves.</li>
<li>Hidden quadratics: $x^4-5x^2+4$, $9^x-4\cdot3^x+3$, $(x^2-3x)^2-2(x^2-3x)-8$. Substitute $u$ and solve in $u$ first.</li>
</ul>
<h3>Inequalities</h3>
<ul>
<li>For a quadratic inequality, find the roots and sketch. $(x-1)(x-4)<0$ is the bit of the U below the axis: $1<x<4$.</li>
<li>Multiplying or dividing by a negative flips the sign. Never multiply by an expression whose sign you don't know; move everything to one side instead.</li>
</ul>
<div class="worked"><h4>Worked example</h4>
<p>For which $k$ does $kx^2+(k+3)x+1=0$ have no real roots?</p>
<p>$\Delta=(k+3)^2-4k=k^2+2k+9=(k+1)^2+8>0$ for every $k$. So it <em>always</em> has real roots. And when $k=0$ it's linear, $3x+1=0$, which still has a root. Answer: no values of $k$.</p>
</div>
<div class="trap"><h4>Traps the examiners set</h4>
<ul><li>The coefficient of $x^2$ could be zero; then it isn't a quadratic.</li>
<li>"Two distinct real roots" needs $\Delta>0$, not $\ge 0$.</li>
<li>After substituting $u=3^x$, reject any $u\le 0$.</li></ul></div>
<div class="speed"><h4>Speed moves</h4>
<ul><li>Complete the square in your head for minimum values. Don't differentiate a quadratic.</li>
<li>Use sum and product of roots whenever a question asks about roots collectively.</li></ul></div>`,
    questions: [
      { id: 'alg-1', d: 1, diag: true, q: R`Simplify $\dfrac{8^{2/3}\times 4^{-1/2}}{2^{-3}}$.`, o: [R`$\tfrac14$`, R`$2$`, R`$4$`, R`$8$`, R`$16$`, R`$32$`], a: 4,
        s: R`$8^{2/3}=2^2=4$, $4^{-1/2}=\tfrac12$, and dividing by $2^{-3}$ multiplies by $8$. So $4\times\tfrac12\times8=16$.`,
        f: R`Write everything as a power of 2: $2^{2}\cdot2^{-1}\cdot2^{3}=2^4$.` },
      { id: 'alg-2', d: 1, q: R`Simplify $\dfrac{1}{\sqrt3-\sqrt2}+\dfrac{1}{\sqrt3+\sqrt2}$.`, o: [R`$0$`, R`$1$`, R`$2\sqrt2$`, R`$\sqrt3$`, R`$2\sqrt3$`, R`$2\sqrt6$`], a: 4,
        s: R`Over a common denominator $(\sqrt3)^2-(\sqrt2)^2=1$, the numerators add to $(\sqrt3+\sqrt2)+(\sqrt3-\sqrt2)=2\sqrt3$.`,
        f: R`The denominators multiply to 1, so the answer is just the sum of the conjugates.` },
      { id: 'alg-3', d: 2, q: R`Find all real values of $k$ for which the equation $kx^2+(k+3)x+1=0$ has no real solutions.`, o: [R`$k<-9$ or $k>-1$`, R`$-9<k<-1$`, R`$k>0$`, R`$k<0$`, R`all real $k$`, R`no real values of $k$`], a: 5,
        s: R`$\Delta=(k+3)^2-4k=(k+1)^2+8>0$ always. For $k=0$ the equation is $3x+1=0$, which has a solution. So it always has a real solution.`,
        f: R`Spot that $k^2+2k+9$ has negative discriminant itself, so it's always positive.` },
      { id: 'alg-4', d: 1, q: R`Which set of $x$ satisfies both $x^2-5x+4<0$ and $2x-3>x$?`, o: [R`$1<x<4$`, R`$3<x<4$`, R`$x>3$`, R`$1<x<3$`, R`$x<1$ or $x>4$`, R`no values of $x$`], a: 1,
        s: R`$(x-1)(x-4)<0$ gives $1<x<4$. The linear one gives $x>3$. Overlap: $3<x<4$.`,
        f: R`Test $x=2$: fails the second inequality, so eliminate anything containing 2.` },
      { id: 'alg-5', d: 1, q: R`What is the minimum value of $2x^2-12x+23$?`, o: [R`$-5$`, R`$3$`, R`$5$`, R`$\tfrac{11}{2}$`, R`$11$`, R`$23$`], a: 2,
        s: R`$2x^2-12x+23=2(x-3)^2+5$, so the minimum is $5$ (at $x=3$).`,
        f: R`Vertex at $x=-b/2a=3$; substitute: $18-36+23=5$.` },
      { id: 'alg-6', d: 3, q: R`What is the sum of the distinct real solutions of $(x^2-3x)^2-2(x^2-3x)-8=0$?`, o: [R`$-3$`, R`$2$`, R`$3$`, R`$4$`, R`$6$`, R`$8$`], a: 4,
        s: R`Let $u=x^2-3x$: $u^2-2u-8=0$, so $u=4$ or $u=-2$. $x^2-3x-4=0$ gives $x=4,-1$; $x^2-3x+2=0$ gives $x=1,2$. All distinct, sum $6$.`,
        f: R`Each quadratic $x^2-3x-u=0$ has root-sum 3. Both have real roots, so the total is $3+3=6$ without solving.` },
    ],
  },
  {
    id: 'poly', paper: 1, spec: 'MM1.6', title: 'Polynomials',
    short: 'Factor and remainder theorems, division, shapes of cubics',
    lesson: R`
<h3>The two theorems you must own</h3>
<ul>
<li><strong>Remainder theorem:</strong> the remainder when $p(x)$ is divided by $(x-a)$ is $p(a)$.</li>
<li><strong>Factor theorem:</strong> $(x-a)$ is a factor of $p(x)$ exactly when $p(a)=0$.</li>
<li>Dividing by a quadratic leaves a linear remainder $rx+s$. Substitute the roots of the divisor to find $r$ and $s$.</li>
</ul>
<h3>Building polynomials from roots</h3>
<p>If a cubic has roots $1,2,3$ it is $k(x-1)(x-2)(x-3)$ for some constant $k$. One extra fact (like $p(0)=12$) pins down $k$.</p>
<h3>How many real roots?</h3>
<p>A cubic $x^3+\dots$ has three distinct real roots exactly when its local maximum is above the axis and its local minimum is below it. Find the stationary points, then check the signs of $p$ there.</p>
<div class="worked"><h4>Worked example</h4>
<p>Remainder when $x^{100}$ is divided by $x^2-1$? Write $x^{100}=(x^2-1)q(x)+rx+s$. Put $x=1$: $1=r+s$. Put $x=-1$: $1=-r+s$. So $r=0$, $s=1$: the remainder is $1$.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Dividing by $(2x-1)$: substitute $x=\tfrac12$, not $x=1$.</li>
<li>"Three real roots" vs "three <em>distinct</em> real roots": a repeated root changes the inequality from strict to non-strict.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Two unknown coefficients and two factors? Two substitutions, two simultaneous equations, done.</li>
<li>Sum of coefficients is $p(1)$; alternating sum is $p(-1)$.</li></ul></div>`,
    questions: [
      { id: 'poly-1', d: 1, diag: true, q: R`When $x^3-4x^2+ax+6$ is divided by $(x-2)$ the remainder is $4$. What is $a$?`, o: [R`$-3$`, R`$-1$`, R`$1$`, R`$2$`, R`$3$`, R`$5$`], a: 4,
        s: R`$p(2)=8-16+2a+6=2a-2=4$, so $a=3$.`, f: R`Remainder theorem: one substitution.` },
      { id: 'poly-2', d: 2, q: R`$(x+1)$ and $(x-2)$ are both factors of $x^3+px^2+qx-6$. What is $p+q$?`, o: [R`$-7$`, R`$-3$`, R`$-1$`, R`$1$`, R`$3$`, R`$7$`], a: 1,
        s: R`$p(-1)=0$: $p-q=7$. $p(2)=0$: $4p+2q=-2$. Solving, $p=2$, $q=-5$, so $p+q=-3$.`,
        f: R`Third factor $(x+c)$: constant term $1\cdot(-2)\cdot c=-6$ gives $c=3$. Then $1+p+q-6=p(1)=(2)(-1)(4)=-8$, so $p+q=-3$.` },
      { id: 'poly-3', d: 2, q: R`For which values of $k$ does $x^3-3x+k=0$ have three distinct real solutions?`, o: [R`$k<-2$`, R`$-2<k<2$`, R`$-2\le k\le 2$`, R`$k>2$`, R`$|k|>2$`, R`all real $k$`], a: 1,
        s: R`Stationary points at $x=\pm1$: $p(-1)=k+2$ (local max), $p(1)=k-2$ (local min). Need $k+2>0>k-2$, i.e. $-2<k<2$.`,
        f: R`Sketch $y=x^3-3x$ (turning values $2$ and $-2$) and ask where the horizontal line $y=-k$ cuts it three times.` },
      { id: 'poly-4', d: 2, q: R`What is the remainder when $x^{100}$ is divided by $x^2-1$?`, o: [R`$0$`, R`$1$`, R`$x$`, R`$x+1$`, R`$2x$`, R`$100x$`], a: 1,
        s: R`Remainder $rx+s$. $x=1$: $r+s=1$; $x=-1$: $-r+s=1$. So $r=0,s=1$.`, f: R`$x^{100}$ is even, so the remainder must be even too: a constant. It equals $1^{100}=1$.` },
      { id: 'poly-5', d: 1, q: R`The cubic $p(x)$ has roots $1$, $2$ and $3$, and $p(0)=12$. What is $p(4)$?`, o: [R`$-24$`, R`$-12$`, R`$-6$`, R`$6$`, R`$12$`, R`$24$`], a: 1,
        s: R`$p(x)=k(x-1)(x-2)(x-3)$; $p(0)=-6k=12$ so $k=-2$. $p(4)=-2\cdot3\cdot2\cdot1=-12$.`, f: R`$p(4)/p(0)=\frac{3\cdot2\cdot1}{(-1)(-2)(-3)}=-1$.` },
    ],
  },
  {
    id: 'func', paper: 1, spec: 'MM1.7, MM8', title: 'Functions and graphs',
    short: 'Transformations, modulus, composition, counting solutions graphically',
    lesson: R`
<h3>Transformations of $y=f(x)$</h3>
<ul>
<li>$y=f(x)+a$: up by $a$. $y=af(x)$: stretch vertically by factor $a$.</li>
<li>$y=f(x+a)$: <em>left</em> by $a$. $y=f(ax)$: stretch horizontally by factor $1/a$.</li>
<li>$y=f(-x)$: reflect in the $y$-axis. $y=-f(x)$: reflect in the $x$-axis.</li>
<li>Track a single point: if $(2,5)$ is on $y=f(x)$ then $(3,\,3\cdot5+2)$ is on $y=3f(x-1)+2$.</li>
</ul>
<h3>Modulus and composition</h3>
<ul><li>$y=|f(x)|$: reflect the parts below the axis upwards. $|g(x)|=c$ splits into $g(x)=c$ or $g(x)=-c$.</li>
<li>$f(g(x))$: apply $g$ first. Usually $f(g(x))\ne g(f(x))$.</li></ul>
<h3>Solutions are intersections</h3>
<p>"How many solutions does $f(x)=g(x)$ have?" means "how many times do the two graphs cross?" Sketch both. This is the single most powerful shortcut on Paper 1.</p>
<div class="worked"><h4>Worked example</h4><p>How many real solutions does $2^x=3-x^2$ have? Sketch $y=2^x$ (rising, through $(0,1)$) and the cap $y=3-x^2$ (peak $3$). They meet at $x=1$ exactly ($2=2$) and once more for negative $x$, where the exponential is small but the cap comes back down. Two solutions.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>$f(x+2)$ moves the graph left, not right.</li><li>Order of transformations matters: $f(2x+2)=f(2(x+1))$ is "shift left 1, then squash", or "squash, then shift left 1"? Check with a point.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Test transformations on one easy point instead of the whole curve.</li><li>Rearrange so one side is a graph you know well.</li></ul></div>`,
    questions: [
      { id: 'func-1', d: 1, diag: true, q: R`The point $(2,5)$ lies on $y=f(x)$. Which point must lie on $y=3f(x-1)+2$?`, o: [R`$(1,17)$`, R`$(3,15)$`, R`$(3,17)$`, R`$(1,13)$`, R`$(3,21)$`, R`$(2,17)$`], a: 2,
        s: R`Need $x-1=2$, so $x=3$; then $y=3\cdot5+2=17$.`, f: R`Shift right 1, stretch by 3, up 2: apply to the point.` },
      { id: 'func-2', d: 1, q: R`How many real solutions does $|x^2-4|=3$ have?`, o: [R`$0$`, R`$1$`, R`$2$`, R`$3$`, R`$4$`, R`$6$`], a: 4,
        s: R`$x^2-4=3$ gives $x=\pm\sqrt7$; $x^2-4=-3$ gives $x=\pm1$. Four.`, f: R`Sketch the W-shape of $|x^2-4|$ (peak 4 at $x=0$); the line $y=3$ is below 4, so it cuts four times.` },
      { id: 'func-3', d: 2, q: R`$f(x)=2x+1$ and $g(x)=x^2$. For which $x$ is $f(g(x))=g(f(x))$?`, o: [R`$x=0$ only`, R`$x=-2$ only`, R`$x=0$ or $x=-2$`, R`$x=0$ or $x=2$`, R`$x=\pm1$`, R`no real $x$`], a: 2,
        s: R`$2x^2+1=(2x+1)^2=4x^2+4x+1$, so $2x^2+4x=0$, $x=0$ or $x=-2$.`, f: R`Plug in options: $x=-2$: $f(4)=9$, $g(-3)=9$. ✓` },
      { id: 'func-4', d: 2, q: R`How many real solutions does $2^x=3-x^2$ have?`, o: [R`$0$`, R`$1$`, R`$2$`, R`$3$`, R`$4$`, R`infinitely many`], a: 2,
        s: R`$h(x)=2^x+x^2-3$ is convex (sum of convex functions), so at most 2 roots. $h(1)=0$, and $h(-1)<0<h(-2)$ gives another. Two.`, f: R`Sketch both graphs.` },
      { id: 'func-5', d: 2, q: R`The curve $y=x^2-4x$ is reflected in the $y$-axis and then translated $3$ units in the positive $y$-direction. What is the equation of the new curve?`, o: [R`$y=x^2+4x+3$`, R`$y=x^2-4x+3$`, R`$y=-x^2+4x+3$`, R`$y=x^2+4x-3$`, R`$y=-x^2-4x+3$`, R`$y=x^2-4x-3$`], a: 0,
        s: R`Reflect in $y$-axis: replace $x$ by $-x$: $y=x^2+4x$. Then add 3.`, f: R`The vertex $(2,-4)$ goes to $(-2,-1)$; only option A has vertex $(-2,-1)$.` },
    ],
  },
  {
    id: 'seq', paper: 1, spec: 'MM2', title: 'Sequences and series',
    short: 'Arithmetic and geometric series, recurrences, binomial expansion',
    lesson: R`
<h3>Formulas to know cold</h3>
<ul>
<li>Arithmetic: $u_n=a+(n-1)d$, $S_n=\frac n2\big(2a+(n-1)d\big)=\frac n2(\text{first}+\text{last})$.</li>
<li>$1+2+\dots+n=\frac{n(n+1)}2$.</li>
<li>Geometric: $u_n=ar^{n-1}$, $S_n=\frac{a(1-r^n)}{1-r}$, and $S_\infty=\frac a{1-r}$ when $|r|<1$.</li>
<li>Binomial: the $x^k$ term of $(a+bx)^n$ is $\binom nk a^{n-k}b^kx^k$.</li>
</ul>
<h3>Recurrences</h3>
<p>Compute the first few terms. TMUA recurrences are almost always periodic or settle into an obvious pattern. Once you find the period, use remainders.</p>
<h3>Counting sums</h3>
<p>"Sum of 1 to 200 not divisible by 3" = (all) − (multiples of 3). Complement counting is usually faster.</p>
<div class="worked"><h4>Worked example</h4><p>$u_1=2$, $u_{n+1}=\dfrac1{1-u_n}$. Then $u_2=-1$, $u_3=\tfrac12$, $u_4=2$: period 3, cycle sum $\tfrac32$. The first 99 terms are 33 cycles ($49\tfrac12$) and $u_{100}=u_1=2$, total $51\tfrac12$.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Off-by-one: the number of terms from $u_5$ to $u_{20}$ is 16.</li><li>Sign of $b$ in binomial terms: $(2-x)^6$ has $b=-1$.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Sum of an AP = number of terms × average of first and last.</li><li>Write out terms until a pattern appears before reaching for algebra.</li></ul></div>`,
    questions: [
      { id: 'seq-1', d: 1, diag: true, q: R`An arithmetic sequence has 3rd term $11$ and 8th term $31$. What is the sum of its first $20$ terms?`, o: [R`$760$`, R`$800$`, R`$820$`, R`$840$`, R`$880$`, R`$1640$`], a: 2,
        s: R`$5d=20$, $d=4$, $a=3$. $S_{20}=10(6+76)=820$.`, f: R`$u_{20}=3+76=79$; $S=20\times\frac{3+79}{2}=820$.` },
      { id: 'seq-2', d: 1, q: R`A geometric series has first term $4$ and sum to infinity $12$. What is its second term?`, o: [R`$\tfrac43$`, R`$2$`, R`$\tfrac83$`, R`$3$`, R`$6$`, R`$8$`], a: 2,
        s: R`$\frac{4}{1-r}=12$ gives $r=\tfrac23$; second term $\tfrac83$.`, f: R`$1-r=\frac{4}{12}$.` },
      { id: 'seq-3', d: 1, q: R`What is the coefficient of $x^3$ in the expansion of $(2-x)^6$?`, o: [R`$-240$`, R`$-160$`, R`$-20$`, R`$20$`, R`$160$`, R`$240$`], a: 1,
        s: R`$\binom63 2^3(-1)^3=20\cdot8\cdot(-1)=-160$.`, f: R`Odd power of $-x$ means negative: eliminate the positives first.` },
      { id: 'seq-4', d: 2, q: R`The sequence $u_n$ has $u_1=2$ and $u_{n+1}=\dfrac{1}{1-u_n}$. What is $u_1+u_2+\dots+u_{100}$?`, o: [R`$2$`, R`$48$`, R`$49\tfrac12$`, R`$50$`, R`$51\tfrac12$`, R`$150$`], a: 4,
        s: R`Terms: $2,-1,\tfrac12,2,\dots$ period 3, cycle sum $\tfrac32$. $33\times\tfrac32+u_{100}=49\tfrac12+2=51\tfrac12$.`, f: R`Find the period, then use $100=3\times33+1$.` },
      { id: 'seq-5', d: 2, q: R`What is the sum of all integers from $1$ to $200$ inclusive that are not divisible by $3$?`, o: [R`$13\,266$`, R`$13\,400$`, R`$13\,467$`, R`$13\,534$`, R`$6633$`, R`$20\,100$`], a: 2,
        s: R`$\sum_{1}^{200}=20100$. Multiples of 3 up to 198: $3(1+\dots+66)=3\cdot2211=6633$. $20100-6633=13467$.`, f: R`Complement counting; the last digit check $0-3\to7$ eliminates fast.` },
    ],
  },
  {
    id: 'coord', paper: 1, spec: 'MM3', title: 'Coordinate geometry and circles',
    short: 'Lines, perpendiculars, circle equations, tangents, circle theorems',
    lesson: R`
<h3>Lines</h3>
<ul><li>Gradients of perpendicular lines multiply to $-1$. The line $ax+by=c$ has gradient $-a/b$.</li>
<li>A perpendicular to $ax+by=c$ is $bx-ay=d$; just find $d$ from the point.</li>
<li>Distance from $(x_0,y_0)$ to $ax+by+c=0$ is $\dfrac{|ax_0+by_0+c|}{\sqrt{a^2+b^2}}$.</li></ul>
<h3>Circles</h3>
<ul><li>$(x-a)^2+(y-b)^2=r^2$. From $x^2+y^2+2gx+2fy+c=0$: centre $(-g,-f)$, $r^2=g^2+f^2-c$.</li>
<li>A line is a tangent when the distance from the centre equals $r$ (or substitute and set $\Delta=0$).</li>
<li>Tangent length from an external point $P$: $\sqrt{|PC|^2-r^2}$ (Pythagoras: radius ⟂ tangent).</li></ul>
<h3>Circle theorems (GCSE, but tested)</h3>
<p>Angle at centre is twice the angle at the circumference; angle in a semicircle is $90^\circ$; opposite angles of a cyclic quadrilateral sum to $180^\circ$; the perpendicular from the centre bisects a chord; alternate segment theorem.</p>
<div class="worked"><h4>Worked example</h4><p>When is $y=x+c$ tangent to $x^2+y^2=8$? Distance from origin to $x-y+c=0$ is $|c|/\sqrt2$. Set equal to $\sqrt8$: $|c|=4$.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Sign of the centre: $x^2-6x$ means centre $x=+3$.</li><li>Check $r^2>0$; some "circles" in options are impossible.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Draw it. A quick sketch eliminates half the options.</li><li>Tangent problems → right angle → Pythagoras.</li></ul></div>`,
    questions: [
      { id: 'coord-1', d: 1, diag: true, q: R`Which is the line through $(1,2)$ perpendicular to $3x-4y=7$?`, o: [R`$4x+3y=10$`, R`$3x-4y=-5$`, R`$4x-3y=-2$`, R`$3x+4y=11$`, R`$4x+3y=2$`, R`$4x-3y=10$`], a: 0,
        s: R`Perpendicular family: $4x+3y=d$. Through $(1,2)$: $d=10$.`, f: R`Swap coefficients and change one sign, then substitute the point.` },
      { id: 'coord-2', d: 1, q: R`What is the radius of the circle $x^2+y^2-6x+4y-12=0$?`, o: [R`$\sqrt{12}$`, R`$4$`, R`$5$`, R`$\sqrt{29}$`, R`$\sqrt{13}$`, R`$25$`], a: 2,
        s: R`$(x-3)^2+(y+2)^2=12+9+4=25$, so $r=5$.`, f: R`$r^2=g^2+f^2-c=9+4+12$.` },
      { id: 'coord-3', d: 2, q: R`For which values of $c$ is the line $y=x+c$ a tangent to the circle $x^2+y^2=8$?`, o: [R`$c=\pm2$`, R`$c=\pm2\sqrt2$`, R`$c=\pm4$`, R`$c=\pm8$`, R`$c=4$ only`, R`$c=\pm\sqrt8$`], a: 2,
        s: R`Distance $|c|/\sqrt2=2\sqrt2$ gives $|c|=4$.`, f: R`By symmetry the tangent point is $(-2,2)$ or $(2,-2)$; then $c=y-x=\pm4$.` },
      { id: 'coord-4', d: 1, q: R`What is the area of the triangle bounded by the lines $y=x$, $y=6-x$ and the $x$-axis?`, o: [R`$6$`, R`$9$`, R`$12$`, R`$18$`, R`$36$`, R`$4\tfrac12$`], a: 1,
        s: R`Vertices $(0,0)$, $(6,0)$, $(3,3)$. Area $\tfrac12\cdot6\cdot3=9$.`, f: R`Sketch: base 6, height 3.` },
      { id: 'coord-5', d: 2, q: R`What is the length of a tangent from the point $(7,1)$ to the circle $(x-1)^2+(y+2)^2=9$?`, o: [R`$3$`, R`$\sqrt{27}$`, R`$6$`, R`$\sqrt{45}$`, R`$9$`, R`$\sqrt{54}$`], a: 2,
        s: R`Distance to centre $(1,-2)$: $\sqrt{36+9}=\sqrt{45}$. Tangent $=\sqrt{45-9}=6$.`, f: R`Radius ⟂ tangent: Pythagoras.` },
    ],
  },
  {
    id: 'trig', paper: 1, spec: 'MM4', title: 'Trigonometry',
    short: 'Exact values, identities, equations, sine and cosine rules, radians',
    lesson: R`
<h3>Exact values (no calculator)</h3>
<p>$\sin30^\circ=\tfrac12$, $\sin45^\circ=\tfrac{\sqrt2}2$, $\sin60^\circ=\tfrac{\sqrt3}2$; cosines are the same list reversed; $\tan30^\circ=\tfrac1{\sqrt3}$, $\tan45^\circ=1$, $\tan60^\circ=\sqrt3$.</p>
<h3>Identities and equations</h3>
<ul><li>$\sin^2\theta+\cos^2\theta=1$, $\tan\theta=\sin\theta/\cos\theta$.</li>
<li>Equations: factorise, <strong>never divide by</strong> $\sin x$ (you lose $\sin x=0$ solutions).</li>
<li>Count solutions with the graph: $\sin(3x)=c$ on $[0,2\pi)$ covers three full periods, so two solutions per period gives six (for $-1<c<1$).</li>
<li>Quadratic in $\sin x$: substitute $s=\sin x$, but remember $-1\le s\le1$ when finding max/min.</li></ul>
<h3>Triangles and circles</h3>
<ul><li>Cosine rule $a^2=b^2+c^2-2bc\cos A$; sine rule $\frac{a}{\sin A}=\frac{b}{\sin B}$; area $\tfrac12ab\sin C$.</li>
<li>Radians: arc $r\theta$, sector $\tfrac12r^2\theta$.</li>
<li>Ambiguous case: $\sin B=k$ gives $B$ and $180^\circ-B$; both may be valid.</li></ul>
<div class="worked"><h4>Worked example</h4><p>Max of $3-2\cos^2x+4\sin x$? Rewrite as $2\sin^2x+4\sin x+1=2(s+1)^2-1$ with $s\in[-1,1]$. Increasing on that interval, so the max is at $s=1$: $7$.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Interval endpoints: is $360^\circ$ included?</li><li>$\sin A=\sin B$ does not mean $A=B$.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Sketch one period, count crossings, multiply.</li><li>Recognise 3-4-5 and 5-12-13 triangles hiding in trig values.</li></ul></div>`,
    questions: [
      { id: 'trig-1', d: 1, diag: true, q: R`How many solutions does $2\sin^2x=\sin x$ have for $0^\circ\le x\le360^\circ$?`, o: [R`$2$`, R`$3$`, R`$4$`, R`$5$`, R`$6$`, R`$7$`], a: 3,
        s: R`$\sin x(2\sin x-1)=0$. $\sin x=0$: $0,180,360$. $\sin x=\tfrac12$: $30,150$. Five.`, f: R`Don't divide by $\sin x$; count both endpoints.` },
      { id: 'trig-2', d: 1, q: R`A triangle has sides $3$, $5$ and $7$. What is its largest angle?`, o: [R`$90^\circ$`, R`$105^\circ$`, R`$120^\circ$`, R`$135^\circ$`, R`$150^\circ$`, R`$60^\circ$`], a: 2,
        s: R`Opposite 7: $\cos A=\frac{9+25-49}{30}=-\tfrac12$, so $A=120^\circ$.`, f: R`$9+25<49$ so obtuse; cosine rule gives a clean $-\tfrac12$.` },
      { id: 'trig-3', d: 1, q: R`A sector of a circle of radius $6$ has perimeter $20$. What is its area?`, o: [R`$12$`, R`$18$`, R`$24$`, R`$30$`, R`$48$`, R`$8\pi$`], a: 2,
        s: R`Arc $=20-12=8$, so $\theta=\tfrac43$. Area $\tfrac12\cdot36\cdot\tfrac43=24$.`, f: R`Area $=\tfrac12 r\times\text{arc}=\tfrac12\cdot6\cdot8$.` },
      { id: 'trig-4', d: 2, q: R`How many solutions does $\sin 3x=\tfrac12$ have for $0\le x<2\pi$?`, o: [R`$2$`, R`$3$`, R`$4$`, R`$6$`, R`$8$`, R`$9$`], a: 3,
        s: R`$3x\in[0,6\pi)$ is three periods, each with two solutions. Six.`, f: R`Periods × solutions per period.` },
      { id: 'trig-5', d: 1, q: R`Given $\sin\theta=\tfrac35$ and $\theta$ is obtuse, what is $\tan\theta$?`, o: [R`$-\tfrac43$`, R`$-\tfrac34$`, R`$-\tfrac35$`, R`$\tfrac34$`, R`$\tfrac43$`, R`$-\tfrac45$`], a: 1,
        s: R`$\cos\theta=-\tfrac45$ (obtuse), so $\tan\theta=-\tfrac34$.`, f: R`3-4-5 triangle; tan is negative in the second quadrant.` },
      { id: 'trig-6', d: 3, q: R`What is the maximum value of $3-2\cos^2x+4\sin x$?`, o: [R`$3$`, R`$5$`, R`$6$`, R`$7$`, R`$9$`, R`$11$`], a: 3,
        s: R`$=2\sin^2x+4\sin x+1=2(\sin x+1)^2-1$. On $-1\le\sin x\le1$ this is largest at $\sin x=1$: $7$.`, f: R`The vertex $s=-1$ is at the edge, so check the other end $s=1$.` },
    ],
  },
  {
    id: 'explog', paper: 1, spec: 'MM5', title: 'Exponentials and logarithms',
    short: 'Log laws, exponential equations, comparing sizes without a calculator',
    lesson: R`
<h3>Laws</h3>
<ul><li>$\log_a(xy)=\log_ax+\log_ay$, $\log_a(x/y)=\log_ax-\log_ay$, $\log_a x^n=n\log_ax$.</li>
<li>$\log_a a=1$, $\log_a1=0$, and $a^{\log_a x}=x$.</li>
<li>$\log_a x$ is only defined for $x>0$: always check solutions.</li></ul>
<h3>Exponential equations</h3>
<p>$a^x=b$ gives $x=\log_ab$. Disguised quadratics: $9^x=(3^x)^2$, $4^x=(2^x)^2$. Reject negative values of $u=a^x$.</p>
<h3>Comparing sizes</h3>
<p>To compare $2^{30}$ and $3^{20}$, write as tenth powers: $8^{10}$ vs $9^{10}$. Or use $\log_{10}2\approx0.301$, $\log_{10}3\approx0.477$, $\log_{10}7\approx0.845$.</p>
<div class="worked"><h4>Worked example</h4><p>Solve $\log_{10}x+\log_{10}(x-3)=1$: $x(x-3)=10$, $x=5$ or $x=-2$. Only $x=5$ makes both logs defined.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>$\log(a+b)\ne\log a+\log b$.</li><li>Extraneous solutions after combining logs.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Rewrite numbers as powers of primes.</li><li>Memorise $\log_{10}2$ and $\log_{10}3$; they make size comparisons instant.</li></ul></div>`,
    questions: [
      { id: 'explog-1', d: 1, diag: true, q: R`Evaluate $\log_2 48-\log_2 3$.`, o: [R`$2$`, R`$3$`, R`$4$`, R`$\log_2 45$`, R`$16$`, R`$5$`], a: 2,
        s: R`$\log_2 16=4$.`, f: R`Subtracting logs divides: $48/3=16$.` },
      { id: 'explog-2', d: 1, q: R`What is the sum of the real solutions of $3^{2x}-4\cdot3^x+3=0$?`, o: [R`$0$`, R`$1$`, R`$2$`, R`$3$`, R`$4$`, R`$\log_3 4$`], a: 1,
        s: R`$u=3^x$: $(u-1)(u-3)=0$, so $x=0$ or $x=1$. Sum 1.`, f: R`Product of $u$-roots is $3=3^{x_1+x_2}$, so $x_1+x_2=1$.` },
      { id: 'explog-3', d: 1, q: R`If $\log_a 2=p$ and $\log_a 3=q$, what is $\log_a 18$?`, o: [R`$p+q$`, R`$2p+q$`, R`$p+2q$`, R`$2pq$`, R`$pq^2$`, R`$p^2q$`], a: 2,
        s: R`$18=2\cdot3^2$, so $p+2q$.`, f: R`Factorise into primes.` },
      { id: 'explog-4', d: 2, q: R`How many real solutions does $\log_{10}x+\log_{10}(x-3)=1$ have?`, o: [R`$0$`, R`$1$`, R`$2$`, R`$3$`, R`infinitely many`, R`it depends on the base`], a: 1,
        s: R`$x(x-3)=10$, $x=5$ or $-2$. Only $x=5$ is in the domain $x>3$.`, f: R`Domain first: $x>3$.` },
      { id: 'explog-5', d: 3, q: R`Which of these is the largest?`, o: [R`$2^{30}$`, R`$3^{20}$`, R`$5^{12}$`, R`$10^{9}$`, R`$7^{11}$`], a: 1,
        s: R`Logs base 10: $9.03$, $9.54$, $8.39$, $9$, $9.30$. Largest $3^{20}$.`, f: R`$3^{20}=9^{10}>8^{10}=2^{30}$; and $9^{10}=9\times9^9$ beats $10^9$ since $0.9^9\approx0.39$ and $9\times0.39>1$.` },
    ],
  },
  {
    id: 'diff', paper: 1, spec: 'MM6, MM8.5', title: 'Differentiation',
    short: 'Gradients, tangents and normals, stationary points, optimisation',
    lesson: R`
<h3>The rules you need</h3>
<ul><li>$\dfrac{d}{dx}x^n=nx^{n-1}$ for rational $n$. Rewrite roots and fractions as powers first: $\frac1{\sqrt x}=x^{-1/2}$.</li>
<li>Tangent at $x=a$: $y-f(a)=f'(a)(x-a)$. Normal gradient: $-1/f'(a)$.</li>
<li>Stationary points: $f'(x)=0$. Use $f''$ or the shape of the curve to classify.</li>
<li>Increasing where $f'>0$, decreasing where $f'<0$.</li></ul>
<h3>Tangents through an external point</h3>
<p>Write the general tangent at $x=a$, then force it through the given point. You get an equation in $a$; its number of solutions is the number of tangents.</p>
<h3>Optimisation</h3>
<p>Express the quantity in one variable, differentiate, set to zero, and check the answer is in the allowed range (a box can't have negative sides).</p>
<div class="worked"><h4>Worked example</h4><p>Tangents to $y=x^2$ through $(0,-4)$: tangent at $a$ is $y=2ax-a^2$. At $x=0$: $-a^2=-4$, $a=\pm2$. Gradients $\pm4$.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Stationary ≠ turning: $y=x^3$ at $0$.</li><li>"Decreasing" intervals: strict vs non-strict ends rarely matter in options, but read carefully.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>For a cubic with positive $x^3$, the left stationary point is the maximum.</li><li>Factorise $f'$ before anything else.</li></ul></div>`,
    questions: [
      { id: 'diff-1', d: 1, diag: true, q: R`What is the gradient of $y=x^3-2x+\dfrac1x$ at $x=1$?`, o: [R`$-2$`, R`$-1$`, R`$0$`, R`$1$`, R`$2$`, R`$4$`], a: 2,
        s: R`$y'=3x^2-2-x^{-2}$; at $1$: $3-2-1=0$.`, f: R`Power rule term by term.` },
      { id: 'diff-2', d: 1, q: R`What is the $y$-coordinate of the local maximum of $y=x^3-6x^2+9x+1$?`, o: [R`$1$`, R`$3$`, R`$5$`, R`$7$`, R`$9$`, R`$-1$`], a: 2,
        s: R`$y'=3(x-1)(x-3)$. Positive cubic, so the max is the left one, $x=1$: $y=5$.`, f: R`Left stationary point is the max for a positive cubic.` },
      { id: 'diff-3', d: 1, q: R`For which $x$ is $f(x)=x^3-3x^2-9x$ decreasing?`, o: [R`$x<-1$`, R`$-1<x<3$`, R`$x>3$`, R`$-3<x<1$`, R`$x<-1$ or $x>3$`, R`$0<x<3$`], a: 1,
        s: R`$f'=3(x-3)(x+1)<0$ between the roots.`, f: R`Negative between roots of an upward quadratic.` },
      { id: 'diff-4', d: 2, q: R`Two tangents to $y=x^2$ pass through $(0,-4)$. What is the product of their gradients?`, o: [R`$-16$`, R`$-4$`, R`$-1$`, R`$4$`, R`$16$`, R`$8$`], a: 0,
        s: R`Tangent at $a$: $y=2ax-a^2$. Through $(0,-4)$: $a=\pm2$, gradients $\pm4$, product $-16$.`, f: R`Symmetry: gradients are opposites.` },
      { id: 'diff-5', d: 2, q: R`The normal to $y=\sqrt x$ at the point where $x=4$ meets the $x$-axis at $P$. What is the $x$-coordinate of $P$?`, o: [R`$-4$`, R`$0$`, R`$4$`, R`$4.5$`, R`$6$`, R`$12$`], a: 3,
        s: R`$y'=\frac1{2\sqrt x}=\tfrac14$, normal gradient $-4$ through $(4,2)$: $y=-4x+18$, $y=0$ at $x=4.5$.`, f: R`From $(4,2)$, gradient $-4$, you drop 2 units in $\tfrac12$ step.` },
      { id: 'diff-6', d: 2, q: R`An open box is made from a $12\,\text{cm}$ square sheet by cutting equal squares of side $x$ from each corner and folding up. What is the maximum volume?`, o: [R`$96$`, R`$108$`, R`$128$`, R`$144$`, R`$162$`, R`$216$`], a: 2,
        s: R`$V=x(12-2x)^2$, $V'=(12-2x)(12-6x)=0$, so $x=2$ (as $x=6$ gives zero). $V=2\cdot64=128$.`, f: R`Try integer $x$: $x=1$: 100; $x=2$: 128; $x=3$: 108.` },
    ],
  },
  {
    id: 'integ', paper: 1, spec: 'MM7', title: 'Integration',
    short: 'Definite integrals vs area, trapezium rule, solving dy/dx = f(x)',
    lesson: R`
<h3>Integrals and area are different things</h3>
<p>$\int_a^b f(x)\,dx$ counts area below the axis as negative. To find a <em>total area</em>, split at the roots and add absolute values.</p>
<ul><li>$\int x^n\,dx=\frac{x^{n+1}}{n+1}+c$ for $n\ne-1$.</li>
<li>$\int_a^b+\int_b^c=\int_a^c$; $\int_a^b=-\int_b^a$.</li>
<li>Area between curves: $\int(\text{top}-\text{bottom})\,dx$ between the intersections.</li></ul>
<h3>Trapezium rule</h3>
<p>$\int_a^b y\,dx\approx\frac h2\big(y_0+2(y_1+\dots+y_{n-1})+y_n\big)$. Overestimates when the curve is convex (bends upwards, like $x^2$), underestimates when concave.</p>
<h3>Differential equations</h3>
<p>$\frac{dy}{dx}=f(x)$: integrate, then use the given point to find $c$.</p>
<div class="worked"><h4>Worked example</h4><p>Area between $y=x^3$ and the $x$-axis from $-1$ to $2$: $\int_{-1}^0$ gives $-\tfrac14$, $\int_0^2$ gives $4$. Area $=\tfrac14+4=\tfrac{17}4$, while the integral is $\tfrac{15}4$.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Options will include both the integral and the area. Read which is asked.</li><li>Odd functions over symmetric limits integrate to zero.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Use symmetry and known shapes (triangles, rectangles) before integrating.</li><li>Convex → trapezium overestimates. Picture the chords sitting above the curve.</li></ul></div>`,
    questions: [
      { id: 'integ-1', d: 1, diag: true, q: R`Evaluate $\displaystyle\int_1^4\left(3\sqrt x-2\right)dx$.`, o: [R`$4$`, R`$6$`, R`$8$`, R`$10$`, R`$14$`, R`$16$`], a: 2,
        s: R`$[2x^{3/2}-2x]_1^4=(16-8)-(2-2)=8$.`, f: R`$\int_1^4 3\sqrt x=2(8-1)=14$, minus $2\times3=6$.` },
      { id: 'integ-2', d: 1, q: R`What is the area enclosed between $y=x^2$ and $y=2x$?`, o: [R`$\tfrac23$`, R`$1$`, R`$\tfrac43$`, R`$2$`, R`$\tfrac83$`, R`$4$`], a: 2,
        s: R`Intersect at $0$ and $2$; $\int_0^2(2x-x^2)dx=4-\tfrac83=\tfrac43$.`, f: R`Parabolic segment = $\tfrac{|a|}{6}(\beta-\alpha)^3=\tfrac16\cdot8$.` },
      { id: 'integ-3', d: 2, q: R`What is the total area between $y=x^3$ and the $x$-axis for $-1\le x\le2$?`, o: [R`$\tfrac{15}4$`, R`$\tfrac{17}4$`, R`$4$`, R`$\tfrac14$`, R`$\tfrac92$`, R`$\tfrac{65}{4}$`], a: 1,
        s: R`$\tfrac14+4=\tfrac{17}4$. ($\tfrac{15}4$ is the integral, not the area.)`, f: R`Split at the root $x=0$.` },
      { id: 'integ-4', d: 2, q: R`The trapezium rule with $2$ strips is used to estimate $\int_0^2x^2\,dx$. Which statement is correct?`, o: [R`It gives $2$, an underestimate`, R`It gives $3$, an underestimate`, R`It gives $3$, an overestimate`, R`It gives $\tfrac83$, exact`, R`It gives $4$, an overestimate`, R`It gives $2$, an overestimate`], a: 2,
        s: R`$\tfrac12(0+2\cdot1+4)=3$; true value $\tfrac83$. Convex curve, so overestimate.`, f: R`Three values: $y=0,1,4$. Then convex means over.` },
      { id: 'integ-5', d: 1, q: R`A curve has $\dfrac{dy}{dx}=6x^2-4x$ and passes through $(1,3)$. What is $y$ when $x=2$?`, o: [R`$8$`, R`$9$`, R`$10$`, R`$11$`, R`$13$`, R`$16$`], a: 3,
        s: R`$y=2x^3-2x^2+c$; $3=0+c$. $y(2)=16-8+3=11$.`, f: R`$y(2)-y(1)=\int_1^2(6x^2-4x)dx=14-6=8$, so $3+8=11$.` },
      { id: 'integ-6', d: 2, q: R`Given $a>0$ and $\displaystyle\int_0^a(2x-1)\,dx=6$, what is $a$?`, o: [R`$2$`, R`$\sqrt6$`, R`$3$`, R`$\tfrac72$`, R`$4$`, R`$6$`], a: 2,
        s: R`$a^2-a=6$, $a=3$ (reject $-2$).`, f: R`Test options: $9-3=6$.` },
    ],
  },
  {
    id: 'gcse', paper: 1, spec: 'M1–M7', title: 'Number, ratio, geometry and probability',
    short: 'GCSE Higher content: percentages, similarity, probability, statistics',
    lesson: R`
<p>Up to a third of TMUA content is GCSE Higher. It looks easy, so people rush it. Slow down just enough to avoid the trap the question is built around.</p>
<h3>Percentages and ratio</h3>
<ul><li>Use multipliers: $+20\%$ is $\times1.2$; $-20\%$ is $\times0.8$; both give $\times0.96$, a $4\%$ fall.</li>
<li>Similar shapes with length ratio $k$: area ratio $k^2$, volume ratio $k^3$.</li></ul>
<h3>Probability</h3>
<ul><li>"At least one": $1-P(\text{none})$.</li>
<li>Without replacement: the denominator drops each time.</li>
<li>Conditional: $P(A\mid B)=P(A\cap B)/P(B)$. Draw a tree or a table.</li></ul>
<h3>Statistics</h3>
<p>Mean × count = total. Removing or adding items is a totals question. Medians and quartiles: order first.</p>
<div class="worked"><h4>Worked example</h4><p>Two similar solids have surface areas in ratio $4:9$. Lengths are in ratio $2:3$, so volumes are $8:27$. If the larger is $54$, the smaller is $16$.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Percentage of what? Increase then decrease by the same percentage never returns to the start.</li><li>Unit conversions: $1\,\text{m}^2=10^4\,\text{cm}^2$.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Totals, not averages.</li><li>Complement for "at least".</li></ul></div>`,
    questions: [
      { id: 'gcse-1', d: 1, diag: true, q: R`A price rises by $20\%$ and then falls by $20\%$. What is the overall change?`, o: [R`no change`, R`$4\%$ decrease`, R`$4\%$ increase`, R`$2\%$ decrease`, R`$40\%$ decrease`, R`$0.4\%$ decrease`], a: 1,
        s: R`$1.2\times0.8=0.96$.`, f: R`Multipliers.` },
      { id: 'gcse-2', d: 1, q: R`A bag has $3$ red and $5$ blue counters. Two are taken without replacement. What is the probability they are the same colour?`, o: [R`$\tfrac{13}{28}$`, R`$\tfrac{15}{28}$`, R`$\tfrac{17}{32}$`, R`$\tfrac12$`, R`$\tfrac{3}{28}$`, R`$\tfrac{5}{14}$`], a: 0,
        s: R`$\frac{3\cdot2+5\cdot4}{8\cdot7}=\frac{26}{56}=\frac{13}{28}$.`, f: R`Count ordered pairs.` },
      { id: 'gcse-3', d: 1, q: R`Two similar solids have surface areas in the ratio $4:9$. The larger has volume $54\,\text{cm}^3$. What is the volume of the smaller?`, o: [R`$16$`, R`$24$`, R`$36$`, R`$18$`, R`$12$`, R`$27$`], a: 0,
        s: R`Length ratio $2:3$, volume ratio $8:27$; $54\times\tfrac8{27}=16$.`, f: R`Square root, then cube.` },
      { id: 'gcse-4', d: 1, q: R`A car travels $120\,\text{km}$ in $1$ hour $30$ minutes. What is its average speed in m/s?`, o: [R`$\tfrac{200}{9}$`, R`$\tfrac{100}{3}$`, R`$80$`, R`$\tfrac{50}{3}$`, R`$\tfrac{400}{9}$`, R`$22$`], a: 0,
        s: R`$80\,\text{km/h}=\frac{80000}{3600}=\frac{200}9\,\text{m/s}$.`, f: R`km/h to m/s: divide by 3.6.` },
      { id: 'gcse-5', d: 1, q: R`Five numbers have mean $12$. One is removed and the mean of the rest is $11$. Which number was removed?`, o: [R`$1$`, R`$11$`, R`$12$`, R`$13$`, R`$16$`, R`$23$`], a: 4,
        s: R`$60-44=16$.`, f: R`Totals.` },
      { id: 'gcse-6', d: 2, q: R`A fair die is rolled three times. What is the probability of at least one six?`, o: [R`$\tfrac12$`, R`$\tfrac{1}{216}$`, R`$\tfrac{91}{216}$`, R`$\tfrac{125}{216}$`, R`$\tfrac{75}{216}$`, R`$\tfrac{1}{6}$`], a: 2,
        s: R`$1-\left(\tfrac56\right)^3=\tfrac{91}{216}$.`, f: R`Complement.` },
    ],
  },

  // ───────────────────────── PAPER 2 ─────────────────────────
  {
    id: 'logic', paper: 2, spec: 'Arg1', title: 'Statements, converse and contrapositive',
    short: 'And, or, not, if–then, only if, converse, contrapositive',
    lesson: R`
<p>Paper 2 is half reasoning. The logic is a small, learnable vocabulary, and students who drill it pick up marks other candidates throw away.</p>
<h3>The building blocks</h3>
<ul><li>"$A$ or $B$" is <em>inclusive</em>: true if at least one is true.</li>
<li>"If $A$ then $B$" ($A\Rightarrow B$) is false <strong>only</strong> when $A$ is true and $B$ is false.</li>
<li>"$A$ only if $B$" means "if $A$ then $B$". "$A$ if $B$" means "if $B$ then $A$". Rewrite every "only if" immediately.</li>
<li>"$A$ if and only if $B$": both directions.</li></ul>
<h3>Converse and contrapositive</h3>
<ul><li><strong>Converse</strong> of $A\Rightarrow B$ is $B\Rightarrow A$. Not equivalent: a true statement can have a false converse.</li>
<li><strong>Contrapositive</strong> is $\text{not }B\Rightarrow\text{not }A$. Always equivalent to the original.</li>
<li><strong>Negation</strong> of $A\Rightarrow B$ is "$A$ and not $B$". It is not another if–then.</li></ul>
<div class="worked"><h4>Worked example</h4><p>"If $x>2$ then $x^2>4$." True. Converse "if $x^2>4$ then $x>2$": false ($x=-3$). Contrapositive "if $x^2\le4$ then $x\le2$": true, as it must be.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Negating "and": the contrapositive of "if $a,b$ odd then $ab$ odd" is "if $ab$ even then <em>at least one</em> of $a,b$ is even", not "both even".</li><li>A false hypothesis makes an if–then statement true.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>In "which of I, II, III are true" questions, decide each with one example or counterexample, then pick the letter.</li><li>If the original is true, its contrapositive is true: decide them together.</li></ul></div>`,
    questions: [
      { id: 'logic-1', d: 1, diag: true, q: R`For integers $n$, which is the contrapositive of "if $n$ is prime, then $n$ is odd"?`, o: [R`If $n$ is odd, then $n$ is prime.`, R`If $n$ is not prime, then $n$ is even.`, R`If $n$ is even, then $n$ is not prime.`, R`$n$ is prime and $n$ is even.`, R`If $n$ is odd, then $n$ is not prime.`, R`$n$ is prime if and only if $n$ is odd.`], a: 2,
        s: R`Swap and negate both parts: if not odd (even) then not prime.`, f: R`Contrapositive: "not B ⇒ not A".` },
      { id: 'logic-2', d: 1, q: R`Which statement is equivalent to "$A$ only if $B$"?`, o: [R`If $B$ then $A$.`, R`If $A$ then $B$.`, R`If not $A$ then not $B$.`, R`$A$ and $B$.`, R`$A$ if and only if $B$.`, R`$A$ or $B$.`], a: 1,
        s: R`"Only if" points forward: $A$ can only happen if $B$ does, so $A\Rightarrow B$.`, f: R`Memorise it: only if = then.` },
      { id: 'logic-3', d: 2, q: R`Consider: (I) if $x>2$ then $x^2>4$; (II) its converse; (III) its contrapositive. Which are true for all real $x$?`, o: [R`none`, R`I only`, R`II only`, R`III only`, R`I and II only`, R`I and III only`, R`II and III only`, R`I, II and III`], a: 5,
        s: R`I true. II: "if $x^2>4$ then $x>2$" fails at $x=-3$. III is equivalent to I.`, f: R`I and III stand or fall together.` },
      { id: 'logic-4', d: 2, q: R`Which is the negation of "if it rains, then the match is cancelled"?`, o: [R`If it does not rain, the match is not cancelled.`, R`If the match is cancelled, it rains.`, R`It rains and the match is not cancelled.`, R`It does not rain and the match is cancelled.`, R`If it rains, the match is not cancelled.`, R`It does not rain or the match is cancelled.`], a: 2,
        s: R`An if–then is false exactly when the hypothesis holds and the conclusion fails.`, f: R`Negation of an implication is an "and", not an "if".` },
      { id: 'logic-5', d: 2, q: R`For real $x$, which are true? (I) if $x^2=4$ then $x=2$; (II) if $x=2$ then $x^2=4$; (III) $x=-2$ only if $x^2=4$.`, o: [R`none`, R`I only`, R`II only`, R`III only`, R`I and II only`, R`I and III only`, R`II and III only`, R`I, II and III`], a: 6,
        s: R`I false ($x=-2$). II true. III means "if $x=-2$ then $x^2=4$": true.`, f: R`Rewrite "only if" as "then".` },
    ],
  },
  {
    id: 'necsuf', paper: 2, spec: 'Arg2', title: 'Necessary and sufficient conditions',
    short: 'Sufficient, necessary, both, neither; if and only if',
    lesson: R`
<h3>Translate before you think</h3>
<ul><li>"$A$ is <strong>sufficient</strong> for $B$" means $A\Rightarrow B$ (A guarantees B).</li>
<li>"$A$ is <strong>necessary</strong> for $B$" means $B\Rightarrow A$ (no B without A).</li>
<li>Necessary and sufficient: $A\Leftrightarrow B$.</li></ul>
<p>In pictures: sufficient means the $A$-region sits inside the $B$-region; necessary means $B$ sits inside $A$.</p>
<h3>The method</h3>
<ol><li>Write the two implications $A\Rightarrow B$ and $B\Rightarrow A$.</li>
<li>Test each: prove it, or find one counterexample.</li>
<li>Read off: both true → necessary and sufficient; only $A\Rightarrow B$ → sufficient not necessary; only $B\Rightarrow A$ → necessary not sufficient; neither → neither.</li></ol>
<div class="worked"><h4>Worked example</h4><p>For integers $m,n$: is "$m+n$ even" necessary/sufficient for "$mn$ odd"? $mn$ odd ⇒ both odd ⇒ sum even: so necessary. Sum even does not force product odd ($2,2$): not sufficient.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Getting the direction backwards. Always write "condition ⇒ statement" for sufficient.</li><li>Ignoring domain: "for real $x$" vs "for positive $x$" changes counterexamples.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Hunt counterexamples among $0$, $1$, $-1$, small negatives and fractions.</li><li>A set picture (intervals on a number line) settles inequality conditions instantly.</li></ul></div>`,
    questions: [
      { id: 'necsuf-1', d: 1, diag: true, q: R`For integers $n$, the condition "$n$ is divisible by $6$" is ___ for "$n$ is divisible by $3$".`, o: [R`necessary but not sufficient`, R`sufficient but not necessary`, R`necessary and sufficient`, R`neither necessary nor sufficient`], a: 1,
        s: R`Divisible by 6 ⇒ divisible by 3, but $3$ itself shows the converse fails.`, f: R`Smaller set inside bigger set → sufficient.` },
      { id: 'necsuf-2', d: 1, q: R`For real $x$, the condition "$x^2<1$" is ___ for "$x<1$".`, o: [R`necessary but not sufficient`, R`sufficient but not necessary`, R`necessary and sufficient`, R`neither necessary nor sufficient`], a: 1,
        s: R`$x^2<1\iff-1<x<1$, which implies $x<1$. But $x=-5$ has $x<1$ and $x^2\ge1$.`, f: R`Interval $(-1,1)$ sits inside $(-\infty,1)$.` },
      { id: 'necsuf-3', d: 1, q: R`For a quadrilateral, "it is a square" is ___ for "its diagonals are equal in length".`, o: [R`necessary but not sufficient`, R`sufficient but not necessary`, R`necessary and sufficient`, R`neither necessary nor sufficient`], a: 1,
        s: R`Squares have equal diagonals; so do non-square rectangles.`, f: R`One counterexample shape kills necessity.` },
      { id: 'necsuf-4', d: 2, q: R`For real $a,b,c$ with $a\ne0$, the condition "$ac<0$" is ___ for "$ax^2+bx+c=0$ has two distinct real roots".`, o: [R`necessary but not sufficient`, R`sufficient but not necessary`, R`necessary and sufficient`, R`neither necessary nor sufficient`], a: 1,
        s: R`$ac<0$ makes $b^2-4ac>0$. But $x^2+3x+1$ has two roots with $ac=1>0$.`, f: R`Product of roots $c/a<0$ means roots of opposite sign, so real and distinct.` },
      { id: 'necsuf-5', d: 2, q: R`For integers $m,n$, the condition "$m+n$ is even" is ___ for "$mn$ is odd".`, o: [R`necessary but not sufficient`, R`sufficient but not necessary`, R`necessary and sufficient`, R`neither necessary nor sufficient`], a: 0,
        s: R`$mn$ odd ⇒ both odd ⇒ sum even. Sum even doesn't force odd product: $m=n=2$.`, f: R`Write the two arrows and test each.` },
    ],
  },
  {
    id: 'quant', paper: 2, spec: 'Arg3–4', title: 'Quantifiers and negation',
    short: 'For all, there exists, order of quantifiers, negating statements',
    lesson: R`
<h3>Two quantifiers</h3>
<ul><li>"For all $x$, $P(x)$": one counterexample makes it false.</li>
<li>"There exists $x$ with $P(x)$" (also "for some"): one example makes it true.</li></ul>
<h3>Negation flips the quantifier</h3>
<ul><li>not (for all $x$, $P$) = there exists $x$ with not $P$.</li>
<li>not (there exists $x$, $P$) = for all $x$, not $P$.</li>
<li>De Morgan: not ($A$ and $B$) = (not $A$) or (not $B$); not ($A$ or $B$) = (not $A$) and (not $B$).</li></ul>
<h3>Order matters</h3>
<p>"For every $x$ there is a $y$ with $y>x^2$" is true ($y$ may depend on $x$). "There is a $y$ such that for every $x$, $y>x^2$" is false (one fixed $y$ can't beat every $x^2$).</p>
<div class="worked"><h4>Worked example</h4><p>Negate "there is a student who has read every book on the list". Step by step: for every student, not (read every book) = for every student, there is a book they haven't read.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>The negation of "all are" is "not all are", not "none are".</li><li>Strict and non-strict inequalities swap under negation: not $(x^2\ge x)$ is $x^2<x$.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Push "not" inwards one symbol at a time.</li><li>For "for all" claims, test $0$, $1$, $-1$, $\tfrac12$ and a large number first.</li></ul></div>`,
    questions: [
      { id: 'quant-1', d: 1, diag: true, q: R`Which is the negation of "for every real $x$, $x^2\ge x$"?`, o: [R`For every real $x$, $x^2<x$.`, R`There exists a real $x$ with $x^2<x$.`, R`There exists a real $x$ with $x^2\le x$.`, R`For every real $x$, $x^2\le x$.`, R`There is no real $x$ with $x^2\ge x$.`], a: 1,
        s: R`Flip "for all" to "exists" and negate $\ge$ to $<$.`, f: R`Quantifier flips; inequality becomes strict.` },
      { id: 'quant-2', d: 2, q: R`Which are true? (I) For every real $x$ there is a real $y$ with $y>x^2$. (II) There is a real $y$ such that $y>x^2$ for every real $x$. (III) For every real $x$ there is a real $y$ with $y^2=x$.`, o: [R`none`, R`I only`, R`II only`, R`III only`, R`I and II only`, R`I and III only`, R`II and III only`, R`I, II and III`], a: 1,
        s: R`I: take $y=x^2+1$. II: any fixed $y$ fails for large $x$. III fails for $x=-1$.`, f: R`Order of quantifiers decides I vs II.` },
      { id: 'quant-3', d: 2, q: R`Which is the negation of "there is a student in the class who has read every book on the list"?`, o: [R`Every student in the class has read every book on the list.`, R`No student in the class has read any book on the list.`, R`Every student in the class has failed to read at least one book on the list.`, R`There is a student who has not read any book on the list.`, R`There is a book on the list that no student has read.`], a: 2,
        s: R`not ∃s ∀b R(s,b) = ∀s ∃b not R(s,b).`, f: R`Flip both quantifiers, negate the core.` },
      { id: 'quant-4', d: 2, q: R`The claim "every integer $n\ge2$ has a prime factor $p$ with $p\le\sqrt n$" is false. Which value of $n$ is a counterexample?`, o: [R`$4$`, R`$9$`, R`$13$`, R`$15$`, R`$25$`, R`$49$`], a: 2,
        s: R`$13$ is prime: its only prime factor is $13>\sqrt{13}$. All the others are composite with a small prime factor.`, f: R`Counterexamples to this claim are exactly the primes.` },
      { id: 'quant-5', d: 2, q: R`Which statement is true?`, o: [R`For every integer $n$, $n^2+n+41$ is prime.`, R`For every integer $n$, $n^2+n$ is even.`, R`For every positive integer $n$, $2^n>n^2$.`, R`For every integer $n$, $n^3-n$ is divisible by $4$.`, R`There is an integer $n$ with $n^2=2$.`], a: 1,
        s: R`$n^2+n=n(n+1)$, a product of consecutive integers. A fails at $n=40$ ($41^2$), C at $n=2$, D at $n=2$ ($6$).`, f: R`Kill false options with small counterexamples.` },
    ],
  },
  {
    id: 'proof', paper: 2, spec: 'Prf1–5', title: 'Proof methods',
    short: 'Direct, cases, contradiction, contrapositive, counterexample, conjecture',
    lesson: R`
<h3>The toolkit</h3>
<ul><li><strong>Direct:</strong> chain valid implications from hypothesis to conclusion.</li>
<li><strong>Cases:</strong> split into exhaustive cases (odd/even, positive/negative, remainders mod 3 or 4).</li>
<li><strong>Contradiction:</strong> assume the opposite, derive something impossible. Classic: $\sqrt2$ is irrational.</li>
<li><strong>Contrapositive:</strong> to show $A\Rightarrow B$, show not $B$ ⇒ not $A$. Ideal when "not $B$" is easier to work with ("if $n^2$ is even then $n$ is even": prove "if $n$ odd then $n^2$ odd").</li>
<li><strong>Counterexample:</strong> one case disproves a "for all" statement.</li></ul>
<h3>Remainders are a superpower</h3>
<p>Squares are $0$ or $1$ mod $4$; odd squares are $1$ mod $8$. These settle many "can never be" questions in a line.</p>
<h3>Conjecture from small cases</h3>
<p>Compute $n=1,2,3,4$, guess the pattern, then justify it. TMUA often gives the pattern and asks which statement is a valid justification.</p>
<div class="worked"><h4>Worked example</h4><p>Can the sum of two odd squares be a square? Odd squares are $1$ mod $4$, so the sum is $2$ mod $4$. Squares are $0$ or $1$ mod $4$. Never.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Checking examples is not a proof of a "for all" statement.</li><li>A proof by contradiction must start by assuming exactly the negation of the claim.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Reach for mod 2, 3, 4 or 8 when a question says "never".</li><li>Expand the expression in the options: identities can be checked at $n=0$ and $n=1$.</li></ul></div>`,
    questions: [
      { id: 'proof-1', d: 1, diag: true, q: R`A proof by contradiction that $\sqrt3$ is irrational would begin by assuming which statement?`, o: [R`$\sqrt3$ is rational, so $\sqrt3=\tfrac pq$ for integers $p,q$ with $q\ne0$ and no common factor.`, R`$\sqrt3$ is irrational.`, R`$3$ is prime.`, R`$\sqrt3=\tfrac pq$ where $p$ and $q$ are both odd.`, R`$\sqrt3$ is not an integer.`], a: 0,
        s: R`Assume the negation of the claim, in a form you can work with.`, f: R`Contradiction = assume the opposite.` },
      { id: 'proof-2', d: 2, q: R`Which of the following can never be the sum of the squares of two odd integers?`, o: [R`$10$`, R`$34$`, R`$a$ perfect square`, R`an even number`, R`$2$ more than a multiple of $8$`], a: 2,
        s: R`Odd squares are $1$ mod $8$, so the sum is $2$ mod $8$ (always even, and $10=1+9$, $34=9+25$). It's $2$ mod $4$, but squares are $0$ or $1$ mod $4$.`, f: R`Work mod 4.` },
      { id: 'proof-3', d: 2, q: R`A convex polygon with $3,4,5,6$ sides has $0,2,5,9$ diagonals. How many diagonals does a convex $12$-sided polygon have?`, o: [R`$44$`, R`$48$`, R`$54$`, R`$60$`, R`$66$`, R`$132$`], a: 2,
        s: R`Each vertex joins to $n-3$ others; each diagonal counted twice: $\frac{n(n-3)}2=\frac{12\cdot9}2=54$.`, f: R`Conjecture $\frac{n(n-3)}2$ and check it fits $3,4,5,6$.` },
      { id: 'proof-4', d: 1, q: R`To prove "for every integer $n$, if $n^2$ is even then $n$ is even", which is the most direct valid approach?`, o: [R`Check that $n=2,4,6$ work.`, R`Prove the converse: if $n$ is even then $n^2$ is even.`, R`Prove the contrapositive: if $n$ is odd then $n^2$ is odd.`, R`Find a counterexample.`, R`Assume $n^2$ is odd and deduce $n$ is odd.`], a: 2,
        s: R`The contrapositive is equivalent, and $(2k+1)^2=2(2k^2+2k)+1$ is odd.`, f: R`Converse proves the wrong direction.` },
      { id: 'proof-5', d: 2, q: R`For every integer $n$, $n(n+1)(n+2)(n+3)+1$ is equal to which of these?`, o: [R`$(n^2+n+1)^2$`, R`$(n^2+3n+1)^2$`, R`$(n^2+3n)^2$`, R`$(n^2+2n+1)^2$`, R`$(n+1)^2(n+2)^2$`], a: 1,
        s: R`$n(n+3)=n^2+3n$ and $(n+1)(n+2)=n^2+3n+2$. With $m=n^2+3n+1$: $(m-1)(m+1)+1=m^2$.`, f: R`Test $n=0$: value $1$. Test $n=1$: $25$. Only B gives $1$ and $25$.` },
    ],
  },
  {
    id: 'errors', paper: 2, spec: 'Err1–2', title: 'Errors in proofs',
    short: 'Dividing by zero, squaring, inequalities, invalid deductions',
    lesson: R`
<p>"Which line contains the error?" questions reward a checklist. Go through the argument line by line and ask: is this step reversible, and is it valid for <em>every</em> value allowed?</p>
<h3>The usual suspects</h3>
<ul><li><strong>Dividing by something that could be zero</strong>: from $ab=ac$ you can't conclude $b=c$ unless $a\ne0$.</li>
<li><strong>Squaring both sides</strong> introduces extra solutions; always check back.</li>
<li><strong>Taking square roots</strong>: $x^2=9$ gives $x=\pm3$.</li>
<li><strong>Inequalities</strong>: multiplying by a negative flips the sign; taking reciprocals reverses only when both sides have the same sign; squaring preserves order only for non-negatives.</li>
<li><strong>Trig</strong>: $\sin A=\sin B$ doesn't give $A=B$.</li>
<li><strong>Logic</strong>: proving the converse instead of the statement; checking examples instead of proving.</li></ul>
<div class="worked"><h4>Worked example</h4><p>"$\sqrt{x+6}=x$, so $x+6=x^2$, so $x=3$ or $x=-2$." The squaring step is not reversible: $x=-2$ gives $\sqrt4=2\ne-2$. Only $x=3$ is a solution.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>A step can be valid but the conclusion still wrong because a <em>later</em> step reverses an implication.</li><li>A correct final answer doesn't make the argument valid.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Plug a specific number into the argument and see which line first becomes false.</li></ul></div>`,
    questions: [
      { id: 'errors-1', d: 1, diag: true, q: R`"Let $a=b$. (1) $a^2=ab$. (2) $a^2-b^2=ab-b^2$. (3) $(a+b)(a-b)=b(a-b)$. (4) $a+b=b$. (5) $2b=b$, so $2=1$." Where is the first error?`, o: [R`line (1)`, R`line (2)`, R`line (3)`, R`line (4)`, R`line (5)`, R`there is no error`], a: 3,
        s: R`Line (4) divides by $a-b=0$.`, f: R`Look for division by an expression that's zero.` },
      { id: 'errors-2', d: 1, q: R`A student solves $\sqrt{x+6}=x$ by squaring to get $x^2-x-6=0$, and concludes "$x=3$ or $x=-2$". Which is correct?`, o: [R`The working and conclusion are correct.`, R`Squaring was invalid, so neither value is a solution.`, R`Only $x=-2$ is a solution.`, R`Only $x=3$ is a solution; squaring introduced $x=-2$.`, R`The quadratic was factorised wrongly.`], a: 3,
        s: R`Check: $x=-2$ gives $\sqrt4=2\ne-2$. Squaring is not reversible.`, f: R`Always substitute back after squaring.` },
      { id: 'errors-3', d: 2, q: R`"In triangles $ABC$ and $PQR$, $\sin A=\sin P$, so $A=P$." Why is this deduction invalid?`, o: [R`Sine is not defined for angles in triangles.`, R`$\sin A=\sin P$ also allows $P=180^\circ-A$.`, R`It only works for right-angled triangles.`, R`Sine is periodic with period $360^\circ$, so $P=A+360^\circ$.`, R`It is valid.`], a: 1,
        s: R`In a triangle both $A$ and $180^\circ-A$ are possible, e.g. $30^\circ$ and $150^\circ$.`, f: R`Sine is symmetric about $90^\circ$.` },
      { id: 'errors-4', d: 2, q: R`"For real $a,b$: if $a<b$ then $\frac1a>\frac1b$." Which pair is a counterexample?`, o: [R`$a=1,b=2$`, R`$a=2,b=3$`, R`$a=-1,b=2$`, R`$a=-3,b=-2$`, R`$a=\tfrac12,b=1$`], a: 2,
        s: R`$-1<2$ but $-1<\tfrac12$. Reciprocals reverse order only when $a,b$ have the same sign.`, f: R`Try opposite signs.` },
      { id: 'errors-5', d: 2, q: R`"$x^2>x$; dividing by $x$ gives $x>1$." Which value of $x$ shows the conclusion is not valid?`, o: [R`$x=2$`, R`$x=\tfrac12$`, R`$x=-1$`, R`$x=1$`, R`$x=0$`], a: 2,
        s: R`$(-1)^2=1>-1$ but $-1\not>1$. Dividing by negative $x$ flips the inequality.`, f: R`Negative numbers break division in inequalities.` },
    ],
  },
  {
    id: 'reason', paper: 2, spec: 'Prf2, Prf5', title: 'Multi-step reasoning',
    short: 'Counting, cycles, logic puzzles, pigeonhole, systematic thinking',
    lesson: R`
<p>The hardest Paper 2 questions are puzzles built from simple pieces. What separates strong candidates is being <em>systematic</em>.</p>
<h3>Strategies</h3>
<ul><li><strong>Inclusion–exclusion</strong>: $|A\cup B|=|A|+|B|-|A\cap B|$.</li>
<li><strong>Cycles</strong>: last digits of powers repeat (period divides 4). Compute the exponent mod the period.</li>
<li><strong>Pigeonhole</strong>: $n+1$ items in $n$ boxes forces a box with two.</li>
<li><strong>Case analysis</strong> for liar/truth-teller puzzles: assume each case and look for a contradiction.</li>
<li><strong>Invariants</strong>: a quantity that never changes (parity, a sum) can rule out an outcome.</li></ul>
<div class="worked"><h4>Worked example</h4><p>A says "B is a knave". B says "A and I are both knights". If B were a knight, A would be a knight, but then A's claim makes B a knave: contradiction. So B is a knave, A's claim is true, A is a knight.</p></div>
<div class="trap"><h4>Traps</h4><ul><li>Double counting in inclusion–exclusion.</li><li>"At least" vs "exactly" in counting.</li></ul></div>
<div class="speed"><h4>Speed moves</h4><ul><li>Write the first few cases in a table. Patterns appear fast.</li><li>Eliminate options that break a quick parity or size check.</li></ul></div>`,
    questions: [
      { id: 'reason-1', d: 2, diag: true, q: R`How many integers $n$ with $1\le n\le100$ are divisible by $2$ or $3$, but not by $5$?`, o: [R`$46$`, R`$50$`, R`$54$`, R`$60$`, R`$67$`, R`$74$`], a: 2,
        s: R`Divisible by 2 or 3: $50+33-16=67$. Of these, divisible by 5 means divisible by 10 or 15: $10+6-3=13$. $67-13=54$.`, f: R`Inclusion–exclusion twice.` },
      { id: 'reason-2', d: 1, q: R`What is the last digit of $7^{2026}$?`, o: [R`$1$`, R`$3$`, R`$7$`, R`$9$`, R`$5$`], a: 3,
        s: R`Last digits cycle $7,9,3,1$. $2026\equiv2\pmod 4$, so the digit is $9$.`, f: R`Period 4.` },
      { id: 'reason-3', d: 2, q: R`Knights always tell the truth; knaves always lie. A says "B is a knave". B says "A and I are both knights". What are A and B?`, o: [R`both knights`, R`both knaves`, R`A knight, B knave`, R`A knave, B knight`, R`it cannot be determined`], a: 2,
        s: R`If B is a knight, A is a knight, but then A truthfully says B is a knave: contradiction. So B is a knave; A's statement is true, so A is a knight. Check: B's claim is false. ✓`, f: R`Test the case that makes a statement strongest.` },
      { id: 'reason-4', d: 2, q: R`What is the smallest number of distinct integers you must choose from $1,2,\dots,20$ to guarantee two of them sum to $21$?`, o: [R`$2$`, R`$10$`, R`$11$`, R`$12$`, R`$20$`, R`$21$`], a: 2,
        s: R`Pairs $(1,20),\dots,(10,11)$ form 10 boxes. You can pick 10 with one from each pair and no sum of 21; the 11th forces a pair.`, f: R`Pigeonhole.` },
      { id: 'reason-5', d: 3, q: R`$f$ is defined on positive integers by $f(1)=1$, $f(2n)=f(n)$, $f(2n+1)=f(n)+1$. What is $f(2026)$?`, o: [R`$5$`, R`$6$`, R`$7$`, R`$8$`, R`$9$`, R`$11$`], a: 3,
        s: R`$f(n)$ counts the 1s in the binary form of $n$. $2026=11111101010_2$ has eight 1s.`, f: R`Spot the binary interpretation from small cases: $f(1..8)=1,1,2,1,2,2,3,1$.` },
    ],
  },
];

// Quick-recall cards for spaced repetition (facts you must retrieve instantly in the exam).
export const FACTS = [
  { id: 'f1', unit: 'trig', front: R`$\sin60^\circ$, $\cos60^\circ$, $\tan60^\circ$`, back: R`$\tfrac{\sqrt3}{2}$, $\tfrac12$, $\sqrt3$` },
  { id: 'f2', unit: 'trig', front: R`$\sin45^\circ$ and $\tan30^\circ$`, back: R`$\tfrac{\sqrt2}{2}$ and $\tfrac{1}{\sqrt3}$` },
  { id: 'f3', unit: 'trig', front: R`Area of a sector, radius $r$, angle $\theta$ (radians)`, back: R`$\tfrac12r^2\theta$; arc length $r\theta$` },
  { id: 'f4', unit: 'alg', front: R`Condition for $ax^2+bx+c=0$ to have two distinct real roots`, back: R`$b^2-4ac>0$ (and $a\ne0$)` },
  { id: 'f5', unit: 'alg', front: R`Sum and product of the roots of $ax^2+bx+c=0$`, back: R`Sum $-\tfrac ba$, product $\tfrac ca$` },
  { id: 'f6', unit: 'seq', front: R`Sum of the first $n$ terms of an arithmetic series`, back: R`$\tfrac n2\big(2a+(n-1)d\big)$ = number of terms × average of first and last` },
  { id: 'f7', unit: 'seq', front: R`Sum to infinity of a geometric series`, back: R`$\tfrac{a}{1-r}$, valid only for $|r|<1$` },
  { id: 'f8', unit: 'seq', front: R`Coefficient of $x^k$ in $(a+bx)^n$`, back: R`$\binom nk a^{n-k}b^k$` },
  { id: 'f9', unit: 'coord', front: R`Centre and radius of $x^2+y^2+2gx+2fy+c=0$`, back: R`Centre $(-g,-f)$, radius $\sqrt{g^2+f^2-c}$` },
  { id: 'f10', unit: 'coord', front: R`Distance from $(x_0,y_0)$ to $ax+by+c=0$`, back: R`$\dfrac{|ax_0+by_0+c|}{\sqrt{a^2+b^2}}$` },
  { id: 'f11', unit: 'explog', front: R`$\log_{10}2$, $\log_{10}3$, $\log_{10}7$ (approx.)`, back: R`$0.301$, $0.477$, $0.845$` },
  { id: 'f12', unit: 'explog', front: R`$\log_a x^n$ and $a^{\log_a x}$`, back: R`$n\log_a x$ and $x$` },
  { id: 'f13', unit: 'integ', front: R`When does the trapezium rule overestimate?`, back: R`When the curve is convex (bends upwards), because the chords lie above the curve.` },
  { id: 'f14', unit: 'integ', front: R`Area enclosed by $y=a(x-\alpha)(x-\beta)$ and the $x$-axis`, back: R`$\tfrac{|a|}{6}(\beta-\alpha)^3$` },
  { id: 'f15', unit: 'diff', front: R`Gradient of the normal if the tangent gradient is $m$`, back: R`$-\tfrac1m$` },
  { id: 'f16', unit: 'func', front: R`Effect of $y=f(x+a)$ and of $y=f(ax)$`, back: R`Translate left by $a$; stretch horizontally by factor $\tfrac1a$` },
  { id: 'f17', unit: 'logic', front: R`"$A$ only if $B$" means…`, back: R`If $A$ then $B$` },
  { id: 'f18', unit: 'logic', front: R`Contrapositive of "if $A$ then $B$"`, back: R`If not $B$ then not $A$ (always equivalent)` },
  { id: 'f19', unit: 'logic', front: R`Negation of "if $A$ then $B$"`, back: R`$A$ and not $B$` },
  { id: 'f20', unit: 'logic', front: R`Converse of "if $A$ then $B$"`, back: R`If $B$ then $A$ (not equivalent in general)` },
  { id: 'f21', unit: 'necsuf', front: R`"$A$ is sufficient for $B$" means…`, back: R`$A\Rightarrow B$` },
  { id: 'f22', unit: 'necsuf', front: R`"$A$ is necessary for $B$" means…`, back: R`$B\Rightarrow A$` },
  { id: 'f23', unit: 'quant', front: R`Negation of "for all $x$, $P(x)$"`, back: R`There exists $x$ such that not $P(x)$` },
  { id: 'f24', unit: 'quant', front: R`Negation of "$A$ and $B$" / "$A$ or $B$"`, back: R`(not $A$) or (not $B$) / (not $A$) and (not $B$)` },
  { id: 'f25', unit: 'proof', front: R`Possible remainders of a square mod 4, and of an odd square mod 8`, back: R`$0$ or $1$; odd squares are $1$ mod $8$` },
  { id: 'f26', unit: 'errors', front: R`From $ab=ac$, when can you conclude $b=c$?`, back: R`Only if $a\ne0$` },
  { id: 'f27', unit: 'errors', front: R`When does $a<b$ imply $\tfrac1a>\tfrac1b$?`, back: R`When $a$ and $b$ have the same sign` },
  { id: 'f28', unit: 'gcse', front: R`Similar solids with length ratio $k$`, back: R`Area ratio $k^2$, volume ratio $k^3$` },
  { id: 'f29', unit: 'reason', front: R`Last digit cycle of powers of 7`, back: R`$7,9,3,1$ (period 4)` },
  { id: 'f30', unit: 'gcse', front: R`$P(\text{at least one})$`, back: R`$1-P(\text{none})$` },
];

export function unitById(id) { return UNITS.find((u) => u.id === id); }
export function questionById(id) {
  for (const u of UNITS) { const q = u.questions.find((x) => x.id === id); if (q) return { ...q, unit: u.id }; }
  return null;
}
export function factById(id) { return FACTS.find((f) => f.id === id); }
export const ALL_QUESTIONS = UNITS.flatMap((u) => u.questions.map((q) => ({ ...q, unit: u.id })));
