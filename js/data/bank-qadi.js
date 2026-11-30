/* Quant & DI — hand-written questions. Many more are generated fresh in js/generators.js. */
(function () {
  const Q = XAT.q, B = XAT.BANK;
  const AR = "Arithmetic", AL = "Algebra", GE = "Geometry & Mensuration", NS = "Number System", MM = "Modern Math";
  B.push(
    Q("q001","QADI",GE,2,"The sides of a triangle are 13 cm, 14 cm and 15 cm. Its area is:",["84 cm²","72 cm²","90 cm²","96 cm²","78 cm²"],0,"Heron: s = 21. Area = √(21·8·7·6) = √7056 = 84.",{tip:"13-14-15 splits into 5-12-13 and 9-12-15 right triangles with height 12: area = ½·14·12 = 84."}),
    Q("q002","QADI",AL,1,"If x + 1/x = 3, then x² + 1/x² equals:",["9","7","11","5","8"],1,"(x + 1/x)² = x² + 1/x² + 2 → 9 − 2 = 7."),
    Q("q003","QADI",NS,2,"The remainder when 2¹⁰⁰ is divided by 7 is:",["1","2","4","3","6"],1,"2³ = 8 ≡ 1 (mod 7). 2¹⁰⁰ = (2³)³³ · 2 ≡ 2."),
    Q("q004","QADI",MM,1,"Three fair coins are tossed. The probability of getting at least one head is:",["1/8","3/8","1/2","7/8","3/4"],3,"1 − P(no head) = 1 − 1/8 = 7/8."),
    Q("q005","QADI",AL,2,"The minimum value of |x − 3| + |x + 2| over all real x is:",["0","1","3","5","6"],3,"Sum of distances from x to 3 and to −2 is minimised for x between them, giving 3 − (−2) = 5."),
    Q("q006","QADI",GE,2,"A circle is inscribed in a square of side 10 cm. The area inside the square but outside the circle is closest to:",["21.5 cm²","25 cm²","18.6 cm²","31.4 cm²","15.7 cm²"],0,"100 − π·5² = 100 − 78.54 = 21.46 cm²."),
    Q("q007","QADI",AR,1,"The price of sugar rises by 25%. By what percent must a household cut consumption to keep its spending unchanged?",["25%","20%","22.5%","15%","18%"],1,"Cut = r/(100 + r) = 25/125 = 20%."),
    Q("q008","QADI",AL,1,"If f(x) = 2x + 3, then f(f(x)) equals:",["4x + 6","4x + 9","2x + 6","4x + 3","2x + 9"],1,"f(2x + 3) = 2(2x + 3) + 3 = 4x + 9."),
    Q("q009","QADI",NS,1,"How many positive factors does 360 have?",["20","24","18","30","36"],1,"360 = 2³·3²·5 → (3+1)(2+1)(1+1) = 24."),
    Q("q010","QADI",MM,2,"In how many distinct ways can the letters of the word LEVEL be arranged?",["120","60","30","20","24"],2,"5!/(2!·2!) = 120/4 = 30 (L and E each repeat twice)."),
    Q("q011","QADI",GE,1,"The distance between the points (1, 2) and (4, 6) is:",["4","5","6","7","√13"],1,"√(3² + 4²) = 5."),
    Q("q012","QADI",AR,1,"A and B together finish a job in 12 days; A alone takes 20 days. B alone will take:",["24 days","30 days","32 days","28 days","36 days"],1,"Work = LCM 60 units. A+B = 5/day, A = 3/day → B = 2/day → 30 days."),
    Q("q013","QADI",AL,1,"log₂8 + log₃81 equals:",["5","6","7","12","8"],2,"3 + 4 = 7."),
    Q("q014","QADI",AL,2,"The sum of the first 20 terms of the AP 5, 8, 11, … is:",["620","670","700","650","690"],1,"S = n/2 [2a + (n−1)d] = 10 × (10 + 57) = 670."),
    Q("q015","QADI",GE,2,"A right circular cone has radius 3 cm and height 4 cm. Its curved surface area is:",["12π cm²","15π cm²","24π cm²","9π cm²","20π cm²"],1,"Slant height l = 5. CSA = πrl = 15π."),
    Q("q016","QADI",MM,2,"A committee of 3 is chosen from 5 men and 4 women. In how many ways can it include at least one woman?",["74","80","84","64","70"],0,"Total C(9,3) = 84; all-men C(5,3) = 10 → 74."),
    Q("q017","QADI",NS,1,"The unit digit of 7²⁰²⁶ is:",["1","3","7","9","5"],3,"Cycle of 7: 7, 9, 3, 1. 2026 mod 4 = 2 → 9."),
    Q("q018","QADI",AR,2,"A sum doubles in 5 years at compound interest. In how many years will it become 8 times?",["10","15","20","25","40"],1,"8 = 2³ → three doubling periods → 15 years."),
    Q("q019","QADI",AR,2,"A trader marks goods 40% above cost and gives a 15% discount. His profit percent is:",["25%","19%","21%","20%","17%"],1,"1.40 × 0.85 = 1.19 → 19%."),
    Q("q020","QADI",GE,3,"Two chords AB and CD of a circle intersect at P inside the circle. If AP = 4, PB = 6 and CP = 3, then PD equals:",["6","7","8","9","4.5"],2,"Intersecting chords: AP·PB = CP·PD → 24 = 3·PD → PD = 8.")
  );
})();
