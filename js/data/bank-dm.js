/* Decision Making — original XAT-style caselets. */
(function () {
  const Q = XAT.q, P = XAT.PASSAGES, B = XAT.BANK;
  const ED = "Ethical Dilemmas", MD = "Managerial Decisions", AD = "Analytical DM";

  P.d_c1 = { title: "Caselet: The audit", text:
`Ritu, a junior accountant at a mid-sized FMCG firm, notices that a regional sales head has been booking next quarter's orders in the current quarter to meet targets. The amounts are small relative to company revenue, but the practice has continued for three quarters. The regional head is popular, is close to the CFO, and has hinted that Ritu's promotion depends on "team spirit". The company has an anonymous ethics hotline that employees rarely use because they doubt its confidentiality.` };
  B.push(
    Q("d001","DM",ED,2,"What is the most appropriate course of action for Ritu?",
      ["Ignore it since the amounts are small.","Confront the regional head publicly in the next review meeting.","Document the entries factually and report them through the ethics hotline or to internal audit.","Resign immediately.","Leak the information to the media."],
      2,"Documenting facts and using the formal channel is legal, protects the firm, and doesn't rely on confrontation. Ignoring is unethical; public confrontation and leaks are disproportionate; resigning doesn't solve the problem.",{passage:"d_c1",tip:"In whistle-blowing cases prefer: document → use proper internal channel → escalate only if it fails."}),
    Q("d002","DM",ED,2,"If Ritu's report is ignored for two months and the practice continues, her best next step is to:",
      ["accept it as company culture","escalate in writing to the audit committee / board-level oversight","alter the entries herself","tell the regional head she will stay quiet in exchange for promotion","post about it on social media"],
      1,"Escalate within the governance structure (audit committee) before going outside. Altering entries is fraud; bargaining is unethical.",{passage:"d_c1"}),
    Q("d003","DM",MD,3,"As CEO, which policy change would best address the root cause revealed by this case?",
      ["Increase sales targets.","Fire the regional head without inquiry.","Make the ethics hotline independently managed and protect reporters from retaliation, while reviewing target-linked incentives.","Ban junior staff from viewing sales data.","Announce that small irregularities are acceptable."],
      2,"Root causes: distrust of the hotline and incentive pressure. Option C fixes both; B skips due process.",{passage:"d_c1"})
  );

  P.d_c2 = { title: "Caselet: The village school", text:
`An NGO runs a free school in a village. A large mining company offers to fund a new building, computers and teacher salaries for five years. In return, the company wants its logo on the building and an annual "career day" where it presents mining jobs to senior students. Some villagers are protesting the company's proposed mine near the river, fearing water pollution. The NGO currently struggles to pay teachers on time.` };
  B.push(
    Q("d004","DM",ED,3,"What should the NGO do?",
      ["Reject the offer outright since the company is controversial.","Accept everything without conditions since students benefit.","Accept the funding with a written agreement that preserves the NGO's independence over curriculum and makes career day include varied careers, while being transparent with villagers.","Accept the funds secretly.","Ask the company to stop the mine as a condition."],
      2,"Balances student welfare with independence and community trust. Outright rejection hurts students; unconditional acceptance risks capture; demanding the mine stop is unrealistic.",{passage:"d_c2"}),
    Q("d005","DM",MD,2,"Which consideration should weigh MOST in the NGO's decision?",
      ["The size of the logo","The long-term educational interests of students and the NGO's credibility in the village","The company's share price","Whether other NGOs accept corporate money","Media coverage"],
      1,"The NGO's mission is education, and its ability to function depends on village trust.",{passage:"d_c2"})
  );

  P.d_c3 = { title: "Caselet: Shift allocation", text:
`A hospital lab must staff 3 shifts (Morning, Evening, Night) on one day using 5 technicians: A, B, C, D, E. Rules:
1. Each shift needs exactly 2 technicians, except Night which needs 1.
2. A cannot work Night.
3. B and C cannot work the same shift.
4. D works only Morning.
5. E must work Evening if C works Morning.
Each technician works exactly one shift.` };
  B.push(
    Q("d006","DM",AD,2,"Which of the following allocations VIOLATES at least one rule?",
      ["M: C, D | E: A, E | N: B","M: B, D | E: A, E | N: C","M: A, D | E: C, E | N: B","M: A, D | E: B, E | N: C","M: A, C | E: D, E | N: B"],
      4,"Option E puts D in Evening, but D works only Morning (rule 4). Options A–D satisfy every rule.",{passage:"d_c3",tip:"For 'which violates' questions test the most restrictive rule (here, D only Morning) first."}),
    Q("d007","DM",AD,2,"If C works Morning, who must work Night?",
      ["A","B","D","E","Either B or E"],
      1,"C in Morning → E in Evening (rule 5). D in Morning (rule 4) → Morning full (C, D). A can't do Night → A in Evening. Remaining B → Night.",{passage:"d_c3"})
  );
  B.push(
    Q("d008","DM",AD,3,"If B works Morning, how many valid allocations are possible?",
      ["1","2","3","4","0"],
      1,"Morning = B, D. Night must be C or E (A can't, B used). Night C → Evening A, E ✓. Night E → Evening A, C ✓ (C is not Morning, so rule 5 doesn't apply). → 2 allocations.",{passage:"d_c3"})
  );

  P.d_c4 = { title: "Caselet: Startup layoffs", text:
`Neel is the founder of a 60-person edtech startup. Funding has dried up; at the current burn rate the company has 4 months of cash. Options under discussion: (a) lay off 20 employees now, extending runway to 9 months; (b) cut everyone's salary by 30% for 6 months, extending runway to 7 months; (c) continue as is and hope to raise funds. Several senior employees have said they would accept salary cuts; many junior employees live on tight budgets.` };
  B.push(
    Q("d009","DM",MD,3,"Which is the most responsible approach for Neel?",
      ["Continue as is; investors may come.","Lay off 20 people without notice to avoid panic.","Share the financial position openly, offer graded salary cuts (higher for seniors and founders, minimal for juniors), and plan targeted layoffs with fair severance if fundraising fails by a set date.","Cut everyone's salary by 30% equally without discussion.","Close the company immediately."],
      2,"Transparency + burden sharing proportional to capacity + a contingency trigger. Hoping (A) is reckless; sudden layoffs and uniform cuts ignore fairness.",{passage:"d_c4"}),
    Q("d010","DM",MD,2,"Which piece of information would be MOST useful before deciding?",
      ["The founder's personal savings","Realistic probability and timeline of raising the next round","Competitors' office locations","The number of employees who like the CEO","Last year's festival budget"],
      1,"All three options hinge on how long until money arrives — the fundraising timeline decides required runway.",{passage:"d_c4"})
  );

  P.d_c5 = { title: "Caselet: Supplier choice", text:
`A garment exporter must choose one supplier for 10,000 shirts.
Supplier X: ₹220/shirt, defect rate 2%, delivery in 20 days.
Supplier Y: ₹200/shirt, defect rate 8%, delivery in 25 days.
Supplier Z: ₹240/shirt, defect rate 1%, delivery in 12 days.
Every defective shirt costs an additional ₹150 to rework (on top of its price). The buyer imposes a penalty of ₹40,000 for each day of delivery beyond 21 days.` };
  B.push(
    Q("d011","DM",AD,2,"Considering price and rework only (ignore delivery), which supplier is cheapest?",
      ["X","Y","Z","X and Y equal","Y and Z equal"],
      1,"X: 2,200,000 + 200×150 = 2,230,000. Y: 2,000,000 + 800×150 = 2,120,000. Z: 2,400,000 + 100×150 = 2,415,000. Y is cheapest.",{passage:"d_c5"}),
    Q("d012","DM",AD,3,"Including delivery penalties, which supplier minimises total cost?",
      ["X","Y","Z","X and Y equal","Cannot be determined"],
      0,"Y is 4 days late → penalty 160,000 → 2,280,000. X on time → 2,230,000. Z → 2,415,000. X is cheapest.",{passage:"d_c5",tip:"Build a cost table: price + defects×rework + lateness×penalty."})
  );

  P.d_c6 = { title: "Caselet: The viral complaint", text:
`A customer posts a video showing a cockroach in a meal delivered by a popular restaurant chain. The video gets 2 million views overnight. The chain's internal check finds the outlet passed a hygiene inspection last month, but CCTV shows a kitchen drain cover left open on the day of the order.` };
  B.push(
    Q("d013","DM",MD,2,"What should the chain do first?",
      ["Claim the video is fake.","Stay silent until the issue dies down.","Publicly apologise, refund the customer, temporarily close the outlet for deep cleaning, and share corrective steps.","Sue the customer for defamation.","Offer the customer money to delete the video."],
      2,"Evidence (open drain) suggests a real lapse. Accountability + corrective action protects trust. Denial, silence, lawsuits or hush money worsen reputational damage.",{passage:"d_c6"}),
    Q("d014","DM",MD,2,"Which long-term step best prevents recurrence?",
      ["Hire a PR agency","Daily hygiene checklists with surprise audits and CCTV review at all outlets","Ban customers from filming","Change the restaurant's name","Reduce the menu"],
      1,"Process control at the root cause (hygiene lapses) across outlets.",{passage:"d_c6"})
  );

  B.push(
    Q("d015","DM",ED,2,"A sales manager learns that her best-performing salesperson has been exaggerating product benefits to customers. Sales are up 30%. What should she do?",
      ["Reward him, as results matter most.","Counsel him privately, make clear that misrepresentation is unacceptable, review affected deals, and set guidelines for the whole team.","Fire him immediately without a conversation.","Ignore it until a customer complains.","Ask other salespeople to copy his style."],
      1,"Address the behaviour, fix the damage to customers, and set norms — proportionate and preventive."),
    Q("d016","DM",ED,3,"A pharma company discovers that a widely used drug it makes has a rare side effect not mentioned on the label. Disclosure will cut sales by an estimated 15%. The best course is to:",
      ["Wait until a regulator asks.","Inform the regulator, update the label and alert doctors promptly.","Quietly reduce production.","Disclose only in countries with strict regulators.","Commission a study and decide after 3 years."],
      1,"Patient safety and legal obligation dominate; prompt disclosure also limits liability."),
    Q("d017","DM",MD,2,"Two equally qualified team members want to lead a high-visibility project. One has seniority; the other proposed the original idea. The manager should:",
      ["Pick the senior member by default.","Pick the idea originator without explanation.","Choose based on clear criteria relevant to the project, explain the decision, and give the other a meaningful role.","Toss a coin.","Lead the project herself to avoid conflict."],
      2,"Transparent criteria and inclusion keep both motivated — fair and practical."),
    Q("d018","DM",MD,2,"A bank branch manager can approve a small loan to a long-standing customer whose documents are complete except for one form that will take a week. The customer needs money for a medical emergency. The best option is:",
      ["Approve the loan without the form.","Reject the loan.","Help the customer apply for an emergency/bridge product permitted by policy, or escalate for an approved exception with documentation.","Lend personal money.","Ask the customer to try another bank."],
      2,"Stays within policy while addressing urgency; bypassing documentation creates risk."),
    Q("d019","DM",ED,2,"An HR manager is asked by the CEO to rate an employee poorly because the employee filed a harassment complaint against a senior. HR should:",
      ["Comply, since the CEO decides.","Refuse the instruction, document it, and ensure the complaint is handled by the internal committee as required by law.","Rate the employee average as a compromise.","Ask the employee to withdraw the complaint.","Resign quietly."],
      1,"Retaliation is illegal and unethical. The complaint must go through the statutory process."),
    Q("d020","DM",AD,2,"A project needs 3 tasks: P (4 days), Q (3 days), R (5 days). Q can start only after P is complete; R can run in parallel with P and Q. Minimum completion time is:",
      ["5 days","7 days","9 days","12 days","8 days"],
      1,"Critical path: P → Q = 7 days; R (5 days) runs in parallel. Total = 7."),
    Q("d021","DM",AD,3,"A café sells coffee at ₹120 (cost ₹50) and sandwiches at ₹150 (cost ₹90). It has capacity to make 200 items/day in total and can sell at most 120 coffees. To maximise profit it should make:",
      ["200 sandwiches","120 coffees and 80 sandwiches","100 of each","120 coffees only","80 coffees and 120 sandwiches"],
      1,"Margins: coffee ₹70, sandwich ₹60. Prefer coffee up to its limit (120), then fill with sandwiches (80). Profit = 8,400 + 4,800 = 13,200."),
    Q("d022","DM",MD,3,"A factory's new automated line will replace 50 workers. The union threatens a strike. Which response best balances efficiency and fairness?",
      ["Install the line and lay off 50 workers immediately.","Scrap the automation.","Phase the rollout, retrain affected workers for maintenance/quality roles, offer voluntary retirement packages, and negotiate the plan with the union.","Wait for the strike to begin and then negotiate.","Outsource the 50 workers' roles."],
      2,"Gets the efficiency gains while managing human cost and industrial relations — the XAT-favoured 'practical + ethical' answer.")
  );
})();
