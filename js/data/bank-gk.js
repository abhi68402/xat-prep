/* General Knowledge — stable static & business GK. Add current affairs via Settings → Import. */
(function () {
  const Q = XAT.q, B = XAT.BANK;
  const BE = "Business & Economy", SG = "Static GK";
  const g = (id, topic, q, opts, ans, exp) => Q(id, "GK", topic, 1, q, opts, ans, exp || "");
  B.push(
    g("g001",SG,"Where is the World Bank headquartered?",["New York","Geneva","Washington, D.C.","Paris"],2),
    g("g002",BE,"In which year was the Reserve Bank of India established?",["1935","1947","1950","1969"],0,"RBI began operations on 1 April 1935."),
    g("g003",BE,"The repo rate is the rate at which:",["banks lend to the public","the RBI lends short-term funds to commercial banks","banks park surplus funds with the RBI","the government borrows abroad"],1,"Banks parking funds with RBI earn the reverse repo / SDF rate."),
    g("g004",BE,"GST was rolled out in India on:",["1 April 2016","1 July 2017","1 January 2018","15 August 2017"],1),
    g("g005",SG,"The World Trade Organization (WTO) is headquartered in:",["Geneva","Vienna","Brussels","New York"],0),
    g("g006",BE,"A 'bull market' refers to a market in which prices are:",["falling","stable","rising","manipulated"],2),
    g("g007",BE,"The Governor of the RBI is appointed by:",["the President on the Parliament's advice","the Central Government","the Supreme Court","the Finance Commission"],1,"Under the RBI Act, 1934, the Central Government appoints the Governor."),
    g("g008",BE,"NITI Aayog replaced which body in 2015?",["Finance Commission","Planning Commission","National Development Council","Election Commission"],1),
    g("g009",BE,"Mutual funds in India are regulated by:",["RBI","IRDAI","SEBI","PFRDA"],2),
    g("g010",BE,"Special Drawing Rights (SDRs) are issued by:",["World Bank","IMF","WTO","BIS"],1),
    g("g011",BE,"Who is a co-founder of Infosys?",["Azim Premji","N. R. Narayana Murthy","Shiv Nadar","Ratan Tata"],1),
    g("g012",BE,"The Tata Group was founded by:",["J. R. D. Tata","Jamsetji Tata","Ratan Tata","Dorabji Tata"],1),
    g("g013",SG,"The currency of Japan is the:",["Won","Yuan","Yen","Ringgit"],2),
    g("g014",BE,"Fiscal deficit equals:",["total expenditure minus total receipts excluding borrowings","revenue expenditure minus revenue receipts","imports minus exports","interest payments minus taxes"],0),
    g("g015",SG,"Which Article of the Indian Constitution deals with Financial Emergency?",["Article 352","Article 356","Article 360","Article 370"],2),
    g("g016",BE,"The 'Make in India' initiative was launched in:",["2012","2014","2016","2019"],1),
    g("g017",BE,"UPI was developed by:",["RBI","SBI","NPCI","SEBI"],2,"National Payments Corporation of India."),
    g("g018",SG,"OPEC is headquartered in:",["Riyadh","Vienna","Geneva","Dubai"],1),
    g("g019",SG,"The largest Indian state by area is:",["Madhya Pradesh","Maharashtra","Uttar Pradesh","Rajasthan"],3),
    g("g020",SG,"The Finance Commission of India is constituted under Article:",["270","280","300","324"],1),
    g("g021",BE,"The insurance sector in India is regulated by:",["SEBI","IRDAI","RBI","NABARD"],1),
    g("g022",BE,"India's Consumer Price Index (CPI) is released by:",["RBI","NSO (MoSPI)","Ministry of Commerce","NITI Aayog"],1),
    g("g023",BE,"Paytm's parent company is:",["One97 Communications","Info Edge","Zomato Ltd","PhonePe Pvt Ltd"],0),
    g("g024",BE,"'Stagflation' describes:",["high growth with low inflation","stagnant growth with high inflation","deflation with high growth","rising exports and falling imports"],1),
    g("g025",SG,"The Asian Development Bank is headquartered in:",["Tokyo","Manila","Beijing","Singapore"],1),
    g("g026",SG,"In BRICS, 'S' originally stood for:",["Singapore","Sri Lanka","South Africa","Saudi Arabia"],2),
    g("g027",BE,"The Laffer curve shows the relationship between:",["inflation and unemployment","tax rates and tax revenue","money supply and prices","exports and exchange rate"],1),
    g("g028",BE,"The Gini coefficient measures:",["inflation","income inequality","GDP growth","unemployment"],1),
    g("g029",SG,"The currency of Bangladesh is the:",["Rupee","Taka","Kyat","Rufiyaa"],1),
    g("g030",SG,"ISRO is headquartered in:",["Sriharikota","Bengaluru","Thiruvananthapuram","Ahmedabad"],1),
    g("g031",SG,"Chandrayaan-3's lander touched down in August 2023 near the Moon's:",["north pole","equator","south pole region","far side"],2),
    g("g032",BE,"Basel norms relate to:",["trade tariffs","capital adequacy of banks","carbon emissions","stock exchange listing"],1),
    g("g033",BE,"The World Economic Forum's annual meeting is held in:",["Geneva","Davos","Zurich","Brussels"],1),
    g("g034",BE,"Amul is best known as a:",["private FMCG company","dairy cooperative","public sector bank","textile mill"],1),
    g("g035",SG,"UNESCO is headquartered in:",["Paris","Rome","New York","Geneva"],0),
    g("g036",BE,"India hosted the G20 Leaders' Summit in New Delhi in:",["2021","2022","2023","2024"],2),
    g("g037",BE,"Which of these is a direct tax?",["GST","Customs duty","Income tax","Excise duty"],2),
    g("g038",BE,"An IPO is:",["a company's first sale of shares to the public","a government bond auction","a merger of two firms","a share buyback"],0)
  );
})();
