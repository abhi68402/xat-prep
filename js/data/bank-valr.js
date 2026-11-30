/* Verbal & Logical Ability — original XAT-style questions (not copied from past papers). */
window.XAT = window.XAT || {};
XAT.PASSAGES = XAT.PASSAGES || {};
XAT.BANK = XAT.BANK || [];
XAT.q = function (id, sec, topic, diff, q, options, answer, exp, extra) {
  return Object.assign({ id, sec, topic, diff, q, options, answer, exp, source: "original" }, extra || {});
};

(function () {
  const Q = XAT.q, P = XAT.PASSAGES, B = XAT.BANK;
  const RC = "Reading Comprehension";

  P.v_p1 = { title: "Nudges", text:
`Policy makers once assumed that people, given the right information, would make the right choices. If citizens saved too little for retirement, the remedy was a pamphlet explaining compound interest. Decades of evidence have humbled this assumption. People who fully understand the arithmetic of saving still fail to save, not because they lack knowledge but because the decision is postponed, framed badly, or buried under more urgent demands.

The response has been the "nudge": a change in how choices are presented that alters behaviour without forbidding any option. Enrolling employees in a pension plan by default, while allowing them to opt out, has raised participation far more than any brochure. Critics call this manipulation. Yet every form must have some default, and a cafeteria must place some dish first. The question is not whether choices will be architected, but whether they will be architected thoughtfully or carelessly.

That defence, however, has limits. A nudge that works because people do not notice it sits uneasily with the ideal of autonomous citizens. The more effective a nudge, the more it may rely on inattention. Its defenders must therefore accept a test of publicity: a nudge is legitimate only if the government would be willing to explain it openly, and if people, once told, would not feel tricked.` };

  B.push(
    Q("v001","VALR",RC,2,"Which of the following best captures the author's position on nudges?",
      ["Nudges are manipulative and should be abandoned in favour of information campaigns.",
       "Nudges are unavoidable in some form, but their legitimacy depends on whether they can survive open disclosure.",
       "Nudges are effective only when people are unaware of them, which makes them always illegitimate.",
       "Information campaigns and nudges are equally effective at changing behaviour.",
       "Governments should use nudges wherever they increase participation."],
      1,"Para 2 argues some choice architecture is unavoidable; para 3 adds the 'test of publicity'. Option B holds both halves. A and C are extreme; D contradicts the pension example; E ignores the limits in para 3.",{passage:"v_p1"}),
    Q("v002","VALR",RC,2,"The pension example in the passage is used primarily to:",
      ["show that employees do not understand compound interest",
       "illustrate that a change in default can outperform the provision of information",
       "argue that opt-out clauses should be removed",
       "prove that brochures are useless in all contexts",
       "highlight the manipulative nature of governments"],
      1,"The example contrasts default enrolment with 'any brochure' — i.e., presentation beats information. 'Useless in all contexts' (D) overstates.",{passage:"v_p1"}),
    Q("v003","VALR",RC,3,"Which of the following, if true, would most WEAKEN the 'test of publicity' as a safeguard?",
      ["Most citizens support default pension enrolment once it is explained.",
       "Some nudges continue to work equally well even after people are told about them.",
       "Governments routinely publish explanations that almost no citizen reads.",
       "Cafeterias in many countries already place healthy food first.",
       "Information campaigns are cheaper than nudges."],
      2,"The test assumes that being 'willing to explain openly' makes a nudge transparent. If explanations are published but unread, a nudge can pass the test while still relying on inattention — weakening the safeguard. B actually supports nudges being non-manipulative.",{passage:"v_p1"})
  );

  P.v_p2 = { title: "The craftsman", text:
`We tend to praise the craftsman for his patience, as though slowness were itself a virtue. But the potter who throws a bowl by hand is not slow because he values slowness; he is slow because the material resists him, and he has learned to listen to that resistance. Each wobble of clay is information. The machine, by contrast, is designed so that resistance never reaches the person operating it. It converts a conversation with material into a command.

This is not an argument against machines. A factory produces bowls that are cheaper, more uniform, and available to people who could never afford a potter's work. The loss is subtler. When resistance disappears, so does a certain kind of knowledge — the knowledge that lives in the hands rather than in a manual. A society can lose that knowledge without noticing, because nothing it consumes appears to be missing.

The danger, then, is not that we will have worse bowls, but that we will forget that making is a form of thinking. A culture that treats production purely as output will be puzzled when its engineers cannot repair what they did not build, and when its designers draw objects that cannot be made.` };

  B.push(
    Q("v004","VALR",RC,2,"According to the author, the craftsman's slowness is best explained by:",
      ["his moral preference for slow work","the resistance of material, which he treats as information","the lack of affordable machines","customers' demand for non-uniform products","the need to train apprentices"],
      1,"'He is slow because the material resists him, and he has learned to listen to that resistance. Each wobble of clay is information.'",{passage:"v_p2"}),
    Q("v005","VALR",RC,2,"The author's attitude towards machines is best described as:",
      ["hostile","indifferent","balanced but cautionary","enthusiastic","nostalgic and dismissive"],
      2,"'This is not an argument against machines' + acknowledges benefits, then warns of a subtle loss → balanced but cautionary.",{passage:"v_p2"}),
    Q("v006","VALR",RC,3,"Which of the following situations best illustrates the danger described in the last paragraph?",
      ["A factory lowers the price of bowls by 40%.",
       "A potter refuses to use an electric wheel.",
       "A design team produces a chair that looks elegant on screen but cannot be manufactured without breaking.",
       "Consumers prefer handmade bowls for gifts.",
       "A museum exhibits machine-made pottery."],
      2,"Last paragraph: designers 'draw objects that cannot be made' because making-knowledge is lost. Option C is a direct instance.",{passage:"v_p2"})
  );

  P.v_p3 = { title: "Urban heat", text:
`On a summer afternoon, a paved city block can be several degrees hotter than a park a few hundred metres away. Asphalt and concrete absorb sunlight during the day and release it slowly at night, so heat-island neighbourhoods often never cool down enough for residents to recover. The burden is not shared equally: poorer districts tend to have fewer trees, denser buildings and less access to air-conditioning.

Planting trees is the most popular remedy, and with reason. A mature canopy shades surfaces and cools the air through transpiration. But trees take a decade or more to mature, need water that heat-stressed cities may lack, and are often planted where land is cheapest rather than where heat is worst. Reflective "cool roofs" act immediately and need no water, though they do little for the pedestrian at street level.

The lesson is not that one remedy is superior, but that heat is a problem of distribution as much as of temperature. A city that reports a lower average temperature may still leave its most vulnerable residents exposed.` };

  B.push(
    Q("v007","VALR",RC,1,"Which of the following is NOT mentioned as a limitation of tree planting?",
      ["Trees take many years to mature.","Trees need water.","Trees may be planted where land is cheap rather than where heat is worst.","Trees increase humidity to dangerous levels."],
      3,"Humidity is never mentioned. The other three limitations appear in paragraph 2.",{passage:"v_p3"}),
    Q("v008","VALR",RC,2,"The statement 'heat is a problem of distribution as much as of temperature' implies that:",
      ["average temperature is an irrelevant measure",
       "policies should be judged by who is protected, not just by average cooling",
       "cool roofs are better than trees",
       "poorer districts are always hotter",
       "trees should be planted only in parks"],
      1,"The next sentence explains: a lower average can still leave vulnerable residents exposed — so evaluate who benefits. A overstates ('irrelevant').",{passage:"v_p3"}),
    Q("v009","VALR",RC,2,"A city must reduce heat stress in a low-income district within one summer, with scarce water. Based on the passage, the most suitable immediate measure is:",
      ["planting saplings along every street","building a large park on the city's outskirts","installing cool roofs while planning targeted tree planting","reporting the city's average temperature","relocating residents"],
      2,"Cool roofs act immediately and need no water; trees take a decade. Combining with targeted planting reflects the 'no single remedy' lesson.",{passage:"v_p3"})
  );

  P.v_p4 = { title: "Poem: The Lamp-lighter", text:
`Each dusk he climbed the narrow stair of streets,
and touched the dark with small, deliberate flame;
nobody thanked him — light is what one meets,
not what one notices, and so his name

stayed in the ledger only. When the town
was wired at last, they praised the humming line
that lit a thousand corners, switched from one;
they did not miss the hand, nor see the sign

that what had glowed was also someone's care.
Now every window answers to a wire,
and evenings come too easily to stare
at what the dark once cost, and who brought fire.` };

  B.push(
    Q("v010","VALR",RC,2,"The central theme of the poem is:",
      ["the superiority of electric light","the invisibility of human labour once it is replaced by technology","the danger of fire in old towns","a lamp-lighter's desire for fame","the cost of electricity"],
      1,"Nobody noticed the lamp-lighter's work; after electrification 'they did not miss the hand' — labour/care becomes invisible.",{passage:"v_p4"}),
    Q("v011","VALR",RC,3,"'light is what one meets, / not what one notices' suggests that:",
      ["light is rarely available","people take for granted what works reliably","the lamp-lighter worked in secret","people prefer darkness","lamps were too dim to notice"],
      1,"Things that are simply there (met) are not consciously noticed — taken for granted.",{passage:"v_p4"}),
    Q("v012","VALR",RC,2,"The tone of the last stanza is best described as:",
      ["celebratory","quietly elegiac","angry","humorous","indifferent"],
      1,"It mourns a forgotten cost and care without anger — elegiac (mournful, reflective).",{passage:"v_p4"})
  );

  const CR = "Critical Reasoning";
  B.push(
    Q("v013","VALR",CR,2,"A company found that branches with more training hours had higher sales. The CEO concluded that increasing training hours in all branches will raise sales. Which of the following is an assumption the CEO makes?",
      ["Training is expensive.","Higher sales did not cause branches to invest in more training.","All branches have the same number of employees.","Sales are measured accurately in all branches.","Employees like training."],
      1,"The CEO infers causation from correlation. The assumption is that the causation doesn't run the other way (richer, high-sales branches buying more training). Negate B → argument collapses.",{tip:"Correlation → causation arguments assume no reverse causation and no third factor."}),
    Q("v014","VALR",CR,2,"City X banned plastic bags; a year later, litter in drains had not reduced. Which of the following best explains this?",
      ["Plastic bags are cheap.","Most drain litter in City X consists of food packaging and bottles, not bags.","The ban was announced in newspapers.","Neighbouring cities also banned plastic bags.","Paper bags cost more."],
      1,"If bags were never a big part of drain litter, removing them wouldn't reduce litter much — resolves the paradox."),
    Q("v015","VALR",CR,2,"'Students who use the library score higher. Therefore the library improves scores.' Which option most WEAKENS this?",
      ["The library has new books.","Students who already study more are the ones who choose to use the library.","Scores rose last year.","The library is open on weekends.","Some students study at home."],
      1,"Alternative cause: diligent students self-select into library use."),
    Q("v016","VALR",CR,3,"An app claims: 'Users who meditate with our app for 30 days report less stress, so our app reduces stress.' Which of the following, if true, would most STRENGTHEN the claim?",
      ["The app has 1 million downloads.","In a randomised trial, users assigned to the app reported less stress than users assigned to a non-meditation app.","Many users stop using the app after a week.","Stress is hard to measure.","Meditation has a long history."],
      1,"A randomised comparison removes self-selection and placebo-of-engagement — strongest support."),
    Q("v017","VALR",CR,2,"All managers in the firm are MBAs. Some MBAs are engineers. Which conclusion definitely follows?",
      ["Some managers are engineers.","No manager is an engineer.","All MBAs are managers.","Some MBAs are managers (if the firm has at least one manager).","All engineers are MBAs."],
      3,"From 'All managers are MBAs', if a manager exists then some MBAs are managers. Nothing certain links managers and engineers.")
  );

  const PJ = "Para Jumbles & Odd Sentence";
  B.push(
    Q("v018","VALR",PJ,2,"Arrange the sentences into a coherent paragraph:\n1. This made the spice routes among the most valuable trade networks in history.\n2. In medieval Europe, pepper was so prized that it was sometimes used to pay rent.\n3. Control of those routes, in turn, shaped the rise of maritime empires.\n4. Its value came from scarcity: it had to travel thousands of miles from India.",
      ["2-4-1-3","4-2-1-3","2-1-4-3","1-2-4-3","2-4-3-1"],
      0,"2 introduces pepper; 4 explains its value ('Its' → pepper); 1 'This' → scarcity making routes valuable; 3 'those routes' follows 1."),
    Q("v019","VALR",PJ,2,"Identify the sentence that does NOT fit the paragraph:\n1. Remote work has reduced commuting time for millions of employees.\n2. Many firms report productivity holding steady or improving.\n3. However, junior staff say they learn less without observing senior colleagues.\n4. Commercial real estate in city centres has seen falling occupancy.\n5. Mentoring, it seems, is harder to replicate over video calls.",
      ["1","2","3","4","5"],
      3,"The paragraph is about remote work's effect on employees and learning. Sentence 4 shifts to real estate markets."),
    Q("v020","VALR",PJ,3,"Choose the best concluding sentence:\n'Early warnings about antibiotic resistance were dismissed because the drugs still worked. Each year of delay allowed resistant strains to spread silently. By the time hospitals noticed, treatment options had narrowed sharply. ____'",
      ["Antibiotics were discovered in 1928.","The lesson is that a threat's invisibility is not evidence of its absence.","Hospitals should hire more staff.","Many bacteria are harmless.","Resistance is a natural process."],
      1,"The paragraph's arc is 'dismissed because things seemed fine → silent spread → crisis'. B generalises that lesson.")
  );

  const VG = "Vocabulary & Grammar";
  B.push(
    Q("v021","VALR",VG,2,"Fill in the blank: 'The minister's speech was so ______ that even her critics found little to object to.'",
      ["inflammatory","anodyne","vitriolic","incendiary","truculent"],
      1,"Anodyne = inoffensive, bland. The others mean aggressive or provocative, which would invite objections."),
    Q("v022","VALR",VG,2,"Choose the pair that best fills the blanks: 'Her ______ manner hid a ______ intellect that surprised everyone in the negotiation.'",
      ["diffident … formidable","arrogant … feeble","brash … timid","loud … mediocre","pompous … ordinary"],
      0,"'hid … surprised' needs contrast: a shy (diffident) manner hiding a powerful (formidable) intellect."),
    Q("v023","VALR",VG,2,"Identify the grammatically correct sentence.",
      ["Neither the manager nor the employees was informed.","Neither the manager nor the employees were informed.","Neither the manager or the employees were informed.","Neither of the manager nor the employees were informed.","Neither the manager nor the employees has been informed."],
      1,"With 'neither … nor', the verb agrees with the nearer subject: 'employees' → 'were'."),
    Q("v024","VALR",VG,1,"Choose the word most nearly OPPOSITE in meaning to 'ephemeral':",
      ["fleeting","enduring","transient","brief","momentary"],
      1,"Ephemeral = short-lived; opposite = enduring."),
    Q("v025","VALR",VG,2,"Select the option that uses 'tenuous' correctly.",
      ["The bridge was tenuous enough to carry trucks.","His link to the scandal was tenuous at best.","She gave a tenuous speech full of energy.","The rope was tenuous and could hold a car.","He was tenuous about winning."],
      1,"Tenuous = very weak or slight; 'a tenuous link' is the standard collocation.")
  );

  const AR = "Analytical Reasoning";
  B.push(
    Q("v026","VALR",AR,2,"Five people A, B, C, D, E sit in a row facing north. C is in the middle. A is to the immediate left of C. E is at an end, and B is not adjacent to A. Who sits at the other end?",
      ["A","B","D","C","Cannot be determined"],
      4,"Positions 1-5, C=3, A=2. Ends 1 and 5. B not adjacent to A → B ≠ 1. So positions 1 and 4/5 for B, D, E: B ∈ {4,5}. If E=5: B=4, D=1. If E=1: B and D take 4,5 in either order — B=4,D=5 or B=5,D=4. Other end can be D or B → cannot be determined."),
    Q("v027","VALR",AR,1,"Find the next term: 2, 6, 12, 20, 30, ?",
      ["40","42","44","36","48"],
      1,"n(n+1): 1·2, 2·3, 3·4, 4·5, 5·6, 6·7 = 42."),
    Q("v028","VALR",AR,2,"In a code, MANAGER is written as NBOBHFS. How is DECIDE written?",
      ["EFDJEF","EFDJFE","EDFJEF","DFDJEF","EFEJEF"],
      0,"Each letter +1: D→E, E→F, C→D, I→J, D→E, E→F → EFDJEF."),
    Q("v029","VALR",AR,3,"Statement: 'If it rains, the match is cancelled.' The match was not cancelled. Which conclusion is valid?",
      ["It rained.","It did not rain.","The match was played indoors.","It may or may not have rained.","The match was postponed."],
      1,"Contrapositive: not cancelled → did not rain."),
    Q("v030","VALR",AR,2,"P is the brother of Q. Q is the daughter of R. S is R's father. How is P related to S?",
      ["Son","Grandson","Nephew","Brother","Cannot be determined"],
      1,"P is R's child (sibling of Q), S is R's father → P is S's grandson (P is a brother, so male).")
  );
})();
