// Ladda exempeldata
// (en JSON-fil med värden från https://www.kaggle.com/code/turgutguvenc/one-sample-t-test-hypothesis-testing/notebook)
let data = (await jload('json/exam-times.json')).map(x => ({ examTimeMinutes: x }));

// Visuell inspektion som histogram

addMdToPage(`
  ## Är datan normalfördelad?
  Den här datan kommer från ett stickprov av hur lång tid det tar att skriva en examen. [Se denna artikel](https://www.kaggle.com/code/turgutguvenc/one-sample-t-test-hypothesis-testing/notebook).
`);

drawGoogleChart({
  type: 'Histogram',
  data: makeChartFriendly(data, 'Examenstid i minuter'),
  options: {
    height: 500,
    width: 1250,
    histogram: {
      bucketSize: 25
    }
  }
});

addMdToPage(`
  Vid en visuell inspektion av datan i historgram-form, ser den ganska normalfördelad, även om normaldelning inte är perfekt och det finns ett lågt extremvärde.
`);

// Omvandla datan tillbaka till en ren array av tal
data = data.map(x => x.examTimeMinutes);

// Gör ett Shapiro-Wilk-test för att få ett p-värde som indikerar
// om vi har en normalfördelning

// Beräkna Shapiro-Wilk p-värdet
let shapiroPValue = stdLib.stats.shapiroWilkTest(data).p;

addMdToPage(`
  ### Shapiro Wilk-test
  Shapiro Wilk-test, **p-värde: ${shapiroPValue.toFixed(3)}** är betydligt större än signifikansnivån, α som vi har satt till 0.05 - dvs. det är troligt att det här är (hyfsat) normalfördelad data.
`);

// Eftersom vi nu vet att datan verkar följa en normalfördelning
// kan vi utföra ett t-test för vår nollhypotes,
// att medeltiden för att skriva examen är ca nullHypothesisValue

let nullHypothesisValue = 170;

let pValue = stdLib.stats.ttest(data, { mu: nullHypothesisValue }).pValue;

let toAdd = `
  ### Nollhypotesprövning
  * Vår **nollhypotes** är att medelvärdet/snitttiden är ca ${nullHypothesisValue} minuter.
  * Vid ett t-test blir **p-värdet ${pValue.toFixed(3)}**.
`;

if (pValue < 0.05) {
  toAdd += `
  * Detta är lägre än signifikansnivån, α som vi har satt till 0.05.
  * Därmed kan vi förkasta vår nollhypotes och anse vår alernativhypotes, att medelvärdet inte är ca 170 minuter är sann.
  `;
}
else {
  toAdd += `
  * Detta är högre än signifikansnivån, α som vi har satt till 0.05.
  * Därmed kan vi *inte* förkasta nollhypotesen, det finns för stor chans/risk att den är sann!
  `;
}

addMdToPage(toAdd);

/*
  * Detta är lägre än signifikansnivån, α som vi har satt till 0.05.
  * Därmed kan vi förkasta vår nollhypotes och anse vår alernativhypotes, att medelvärdet inte är ca 170 minuter är sann.*/

// Men vad är det faktiska medelvärdet?
addMdToPage(`
  ### Vad är det faktiska medelvärdet?
  Det faktiska medelvärdet är **${s.mean(data).toFixed(1)}** minuter, men om detta är ett stickprov kan vi inte vara säkra på att medelvärdet är helt korrekt, utan en hypotesprövning!  
`);