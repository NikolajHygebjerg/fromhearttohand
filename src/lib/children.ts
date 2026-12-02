import type { Child } from "./types";

const photo = (file: string) => `/photos/${file}`;

/** Teksterne er hentet fra den offentlige side fromhearttohand.dk/bliv-fadder. */
export const children: Child[] = [
  {
    slug: "nana-aquah-lord",
    name: "Nana Aquah Lord",
    born: "24/12/09",
    monthly: null,
    missing: null,
    goesTo: "Ikke oplyst",
    photo: photo("1738-Nana-Aquah-2-1.jpg"),
    story:
      "Nana er en af de børn, foreningen allerede følger. På den offentlige side står fødselsdatoen 24. december 2009. Der er ikke offentliggjort en længere historie.",
  },
  {
    slug: "henry-obinim",
    name: "Henry Obinim",
    born: "22/02/08",
    monthly: 150,
    missing: 50,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1739-Henry-2.jpg"),
    story:
      "Henry bor med sine tre søskende, sin nevø og sin mor. Da faderen forlod familien, var de tvunget til at flytte ind i et halvfærdigt lille hus. Moderen driver nu en frisørsalon i hjemmet på et lån, som From Heart to Hand har givet hende, men det er stadig meget svært at forsørge børnene, og de mangler penge til de mest basale ting.",
  },
  {
    slug: "louis-obinim",
    name: "Louis Obinim",
    born: "03/06/06",
    monthly: 150,
    missing: 50,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1740-Louis-1.jpg"),
    story:
      "Louis bor med sine tre yngre søskende, sin fætter og sin mor. Da faderen forlod familien, var de tvunget til at flytte ind i et halvfærdigt lille hus. Moderen driver nu en frisørsalon i hjemmet på et lån, som From Heart to Hand har givet hende, men det er stadig meget svært at forsørge børnene, og de mangler penge til de mest basale ting.",
  },
  {
    slug: "kingsley-asamoah",
    name: "Kingsley Asamoah",
    born: "14/03/02",
    monthly: 400,
    missing: 200,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1748-Kingsley.jpg"),
    story:
      "Kingsley er anden ældst i en søskendeflok på fem, og de bor alle sammen med deres mor. Da foreningen mødte familien, var faderen alvorligt syg, og moderen havde derfor i flere år været alene om at forsørge ham og alle fem børn. Foreningen hjalp ham økonomisk til at blive opereret, og ikke lang tid efter var han arbejdsdygtig igen. Desværre forlod faderen familien ikke lang tid efter, og moderen har siden da været alene med ansvaret for alle fem børn. Efter sommerferien 2015 begyndte Kingsley på Senior High School.",
  },
  {
    slug: "christabell-asamoah",
    name: "Christabell Asamoah",
    born: "14/03/00",
    monthly: 500,
    missing: 250,
    goesTo: "Skolegang (kostskole), sygesikring og personlige ejendele",
    photo: photo("1747-Christabell-2.jpg"),
    story:
      "Christabell er ældst af fem. To af hendes brødre er Kingsley og Kelvin. Da foreningen mødte familien, var faderen alvorligt syg, og moderen havde derfor i flere år været alene om at forsørge ham og alle fem børn. Foreningen hjalp ham økonomisk til at blive opereret, og ikke lang tid efter var han arbejdsdygtig igen. Desværre forlod faderen familien ikke lang tid efter, og moderen har siden da været alene med ansvaret for alle fem børn. Christabell går på Senior High School som kostskoleelev.",
  },
  {
    slug: "enock-akrugu",
    name: "Enock Akrugu",
    born: "01/01/97",
    monthly: 650,
    missing: 400,
    goesTo: "Skolegang, mad og personlige ejendele",
    photo: photo("1701-Enock-1.jpg"),
    story:
      "Enocks mor er fattig og mentalt handicappet, derfor har han og broderen, Samuel, tidligere boet på et børnehjem. From Heart to Hand har hjulpet dem med at flytte fra børnehjemmet, og de har efterfølgende boet hos deres onkel. Efter sommerferien 2015 begyndte Enock på en kostskole, hvor han tager Senior High School.",
  },
  {
    slug: "joshua-awuni",
    name: "Joshua Awuni",
    born: "Ikke oplyst",
    monthly: 400,
    missing: 200,
    goesTo: "Skolegang, sygesikring, tøj og mad",
    photo: photo("1755-Joshua-1.jpg"),
    story:
      "Joshuas mor sælger æg, og faderen arbejder som lastbilschauffør. Forældrene og deres fem børn har boet under dårlige forhold med kun et værelse. Gennem From Heart to Hand blev der i 2014 skaffet midler til en treværelses lejlighed til familien. Det er svært for faderen at forsørge hele familien, og de har derfor brug for hjælp.",
  },
  {
    slug: "kwaku-emmanuel",
    name: "Kwaku Emmanuel",
    born: "31/03/10",
    monthly: 150,
    missing: 70,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1705-Kwaku-Emmanuel-3.jpg"),
    story:
      "Kwakus mor er meget fattig, og derfor har From Heart to Hand hjulpet hende siden Kwaku blev født. Foreningen støtter også Kwakus søskende: Kwabena og Akous.",
  },
  {
    slug: "david",
    name: "David",
    born: "2011",
    monthly: 100,
    missing: 0,
    goesTo: "Vuggestue, sygesikring og personlige ejendele",
    photo: photo("1746-David-1.jpg"),
    story:
      "David bor med sin mor Esther og lillesøster Liane. Faren bor også hos dem, men han gider ikke involvere sig i familien. Da Esther skulle føde datteren Liane, måtte hun bede naboen om hjælp til at passe David, da faren ikke ville se efter ham.\n\nModeren kæmper for at få pengene til at slå til. Med mandens bidrag når hun ikke ret langt. Han har desuden været syg og har derfor ikke kunnet arbejde.",
  },
  {
    slug: "fredrick-osai",
    name: "Fredrick Osai",
    born: "09/05/13",
    monthly: 580,
    missing: 80,
    goesTo: "Vuggestue, sygesikring, mad og tøj",
    photo: photo("1761-Fredrick-3-2.jpg"),
    story:
      "Da Frederick var 9 måneder, vejede han 3,4 kg og var meget tæt på at dø af underernæring. Fredricks læge ringede til From Heart to Hand for at høre, om foreningen kunne hjælpe. Med den hjælp er Fredrick på rette vej og bor nu på foreningens center i Ghana. Moderen er hjemløs og formår ikke at tage sig af Fredrick, og faderen afsoner en 15-årig fængselsdom.\n\nFredrick er ikke længere underernæret, men på grund af manglende næring er han i dag bagud i sin udvikling i forhold til sin alder. Han er velfungerende og trives rigtig godt på centeret. Fredrick er fornylig startet i vuggestue.",
  },
  {
    slug: "liane",
    name: "Liane",
    born: "Juli 2014",
    monthly: 100,
    missing: 0,
    goesTo: "Sygesikring, mad og tøj",
    photo: photo("1766-Liane-1.jpg"),
    story:
      "Liane bor med sin mor Esther og storebror David. Faren bor også hos dem, men han gider ikke involvere sig i familien. Da Esther skulle føde Liane, måtte hun bede naboen om hjælp til at passe David, da faren ikke ville se efter ham.\n\nModeren kæmper for at få pengene til at slå til. Med mandens bidrag når hun ikke ret langt. Han har desuden været syg og har derfor ikke kunnet arbejde.",
  },
  {
    slug: "nana-aduah-asamoah",
    name: "Nana Aduah Asamoah",
    born: "Ikke oplyst",
    monthly: 200,
    missing: 150,
    goesTo: "Skolegang, sygesikring og tøj",
    photo: photo("1751-Nana-Aduah-1.jpg"),
    story:
      "Nana er yngst i en søskendeflok på fem, og de bor alle sammen med deres mor. Da foreningen mødte familien, var faderen alvorligt syg, og moderen havde derfor i flere år været alene om at forsørge ham og alle fem børn. Foreningen hjalp ham økonomisk til at blive opereret, og ikke lang tid efter var han arbejdsdygtig igen. Desværre forlod faderen familien ikke lang tid efter, og moderen har siden da været alene med ansvaret for alle fem børn.",
  },
  {
    slug: "armstrong-asamoah",
    name: "Armstrong Asamoah",
    born: "Ikke oplyst",
    monthly: 200,
    missing: 150,
    goesTo: "Skole, sygesikring og tøj",
    photo: photo("1750-Armstrong.jpg"),
    story:
      "Armstrong har fire søskende, og de bor alle sammen med deres mor. Da foreningen mødte familien, var faderen alvorligt syg, og moderen havde derfor i flere år været alene om at forsørge ham og alle fem børn. Foreningen hjalp ham økonomisk til at blive opereret, og ikke lang tid efter var han arbejdsdygtig igen. Desværre forlod faderen familien ikke lang tid efter, og moderen har siden da været alene med ansvaret for alle fem børn.",
  },
  {
    slug: "benedict-nhyira-appiah",
    name: "Benedict Nhyira Appiah",
    born: "Oktober 2012",
    monthly: 200,
    missing: 0,
    goesTo: "Børnehave, sygesikring og personlige ejendele",
    photo: photo("1758-Benedict-3.jpg"),
    story:
      "Benedict kom til verden ved kejsersnit og vejede 4 kg — stor og stærk. Benedicts mor er meget fattig og alene med fire drenge.",
  },
  {
    slug: "liane-amponsah-antwiwaa",
    name: "Liane Amponsah Antwiwaa",
    born: "2012",
    monthly: 200,
    missing: 200,
    goesTo: "Skolepenge, sygesikring, hospitalsbesøg og personlige ejendele",
    photo: photo("1754-Liane-Antwiwaa.jpg"),
    story:
      "Lianes mor er kun 18 år gammel. Hun har aldrig gået i skole og har heller ikke noget arbejde. Lianes forældre er ikke længere sammen og bor derfor i moderens families hus. Familien hjælper ikke til med at se efter Liane, og moderen har svært ved at klare det hele selv. Foreningen støtter derfor moderen i dagligdagen og hjælper Liane på hospitalet, når hun er syg. Liane går i børnehave ikke langt fra, hvor de bor.",
  },
  {
    slug: "kwabena-joseph",
    name: "Kwabena Joseph",
    born: "2001",
    monthly: 200,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1706-Kwabena-1.jpg"),
    story:
      "Kwabenas mor er meget fattig, og han har derfor tidligere boet på et børnehjem. From Heart to Hand har hjulpet familien, og Kwabena bor nu igen hos sin mor. Foreningen støtter også Kwabenas søskende: Kwaku, Akous og Ernestina.",
  },
  {
    slug: "philippa-amankwa",
    name: "Philippa Amankwa",
    born: "03/01/03",
    monthly: 300,
    missing: 200,
    goesTo: "Skolegang, sygesikring, tøj og mad",
    photo: photo("1713-Philipa-1.jpg"),
    story:
      "Philippas mor, Christiana, døde i marts 2015 fra sine syv børn. From Heart to Hand byggede i 2013 et hus til familien. De ældste søskende ønsker, at familien skal blive sammen, hvilket foreningen støtter, og derfor har de skolesøgende børn brug for ekstra støtte.",
  },
  {
    slug: "felicia-amankwaah",
    name: "Felicia Amankwaah",
    born: "06/06/96",
    monthly: 450,
    missing: 300,
    goesTo: "Skolegang (kostskole), sygesikring og personlige ejendele",
    photo: photo("1745-Felicia-2.jpg"),
    story:
      "Felicias mor, Christiana, døde i marts 2015 fra sine syv børn. From Heart to Hand byggede i 2013 et hus til familien. De ældste søskende ønsker, at familien skal blive sammen, hvilket foreningen støtter, og derfor har de skolesøgende børn brug for ekstra støtte. Felicia er i 2015 begyndt på Senior High School som kostskoleelev.",
  },
  {
    slug: "james-amankwaah",
    name: "James Amankwaah",
    born: "16/07/98",
    monthly: 400,
    missing: 0,
    goesTo: "Skolegang, sygesikring, tøj og mad",
    photo: photo("1715-James-2.jpg"),
    story:
      "James' mor, Christiana, døde i marts 2015 fra sine syv børn. From Heart to Hand byggede i 2013 et hus til familien. De ældste søskende ønsker, at familien skal blive sammen, hvilket foreningen støtter, og derfor har de skolesøgende børn brug for ekstra støtte.",
  },
  {
    slug: "akua-nhyira-1",
    name: "Akua Nhyira, 1. tvilling",
    born: "22/01/13",
    monthly: 200,
    missing: 200,
    goesTo: "Vuggestue, sygesikring og personlige ejendele",
    photo: photo("1759-Tvilling-1.jpg"),
    story:
      "Akua vejede kun 1900 g, da hun blev født, og hendes tvillingesøster 1700 g. Deres mor døde under fødslen, og efterfølgende løb faderen sin vej. Pigerne bor nu hos deres mormor, men hun er meget fattig og har brug for hjælp til at tage sig af dem.\n\nPigerne og deres bedstemor har i en periode boet på foreningens center, da de var så underernærede, at man var bekymret for deres helbred. Dengang var de på specialkost og kom til sundhedsplejersken én gang om ugen for at blive målt og vejet. I dag er de stadig meget små og bagud i deres udvikling, men de er velfungerende og er startet i vuggestue.",
  },
  {
    slug: "akua-nhyira-2",
    name: "Akua Nhyira, 2. tvilling",
    born: "22/01/13",
    monthly: 200,
    missing: 100,
    goesTo: "Vuggestue, sygesikring og personlige ejendele",
    photo: photo("1760-Tvilling-2-scaled.jpg"),
    story:
      "Akua vejede kun 1700 g, da hun blev født, og hendes tvillingesøster 1900 g. Deres mor døde under fødslen, og efterfølgende løb faderen sin vej. Pigerne bor nu hos deres mormor, men hun er meget fattig og har brug for hjælp til at tage sig af dem.\n\nPigerne og deres bedstemor har i en periode boet på foreningens center, da de var så underernærede, at man var bekymret for deres helbred. Dengang var de på specialkost og kom til sundhedsplejersken en gang om ugen for at blive målt og vejet. I dag er de stadig meget små og bagud i deres udvikling, men de er velfungerende og er startet i vuggestue.",
  },
  {
    slug: "emmanuel-nana-amankwa",
    name: "Emmanuel Nana Amankwa",
    born: "01/02/06",
    monthly: 300,
    missing: 0,
    goesTo: "Skolegang, sygesikring, tøj og mad",
    photo: photo("1709-Emmanuel-1.jpg"),
    story:
      "Emmanuels mor, Christiana, døde i marts 2015 fra sine syv børn. From Heart to Hand byggede i 2013 et hus til familien. De ældste søskende ønsker, at familien skal blive sammen, hvilket foreningen støtter, og derfor har de skolesøgende børn brug for ekstra støtte.",
  },
  {
    slug: "kelvin-asamoah",
    name: "Kelvin Asamoah",
    born: "16/10/04",
    monthly: 250,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1749-Kelvin.jpg"),
    story:
      "Kelvin er den midterste i en søskendeflok på fem, og de bor alle sammen med deres mor. Da foreningen mødte familien, var faderen alvorligt syg, og moderen havde derfor i flere år været alene om at forsørge ham og alle fem børn. Foreningen hjalp ham økonomisk til at blive opereret, og ikke lang tid efter var han arbejdsdygtig igen. Desværre forlod faderen familien ikke lang tid efter, og moderen har siden da været alene med ansvaret for alle fem børn.",
  },
  {
    slug: "harrote-kobina",
    name: "Harrote Kobina",
    born: "05/06/06",
    monthly: 150,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1710-Harrote.jpg"),
    story:
      "Harrotes mor, Talata, er meget fattig og har svært ved at tage sig af sine fem børn. Faren døde, da moren ventede Harrote. From Heart to Hand Ghana støtter familien økonomisk og gennem rådgivning. Familien har tidligere boet 5 måneder på foreningens center.",
  },
  {
    slug: "akia-bonsu",
    name: "Akia Bonsu",
    born: "2008",
    monthly: 100,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1722-Akua-3.jpg"),
    story:
      "Akia bor ved sine bedsteforældre og faster. Akias mor efterlod Akia ved hendes fars forældre og søster, da hun var to år, fordi moderen ikke selv havde mulighed for at forsørge hende. Akias far ville ikke hjælpe moderen med at tage sig af Akia, hverken økonomisk eller praktisk. Fasteren har i forvejen tre børn, og familien har ikke mange penge at gøre med.",
  },
  {
    slug: "habeku-eshen",
    name: "Habeku Eshen",
    born: "09/08/08",
    monthly: 100,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1737-Hebeku-2.jpg"),
    story:
      "Habeku bor med sin mor og syv søskende i en halvfærdig bygning, som ikke er deres. Habeku har to trillingesøskende, Magdalena og Nahamiah. Da Habekus far fandt ud af, at moderen ventede trillinger, forlod han familien. Habekus mor står efterfølgende alene med ansvaret for at forsørge børnene.",
  },
  {
    slug: "nahamiah-eshen",
    name: "Nahamiah Eshen",
    born: "09/08/08",
    monthly: 100,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1741-Nahamiah-1.jpg"),
    story:
      "Nahamiah bor med sin mor og syv søskende i en halvfærdig bygning, som ikke er deres. Nahamiah har to trillingesøskende, Habeku og Magdalena. Da Nahamiahs far fandt ud af, at moderen ventede trillinger, forlod han familien. Nahamiahs mor står efterfølgende alene med ansvaret for at forsørge børnene.",
  },
  {
    slug: "magdalena-eshen",
    name: "Magdalena Eshen",
    born: "09/08/08",
    monthly: 100,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1732-Magdalena-2-scaled-e1586243461314.jpg"),
    story:
      "Magdalena bor med sin mor og syv søskende i en halvfærdig bygning, som ikke er deres. Magdalena har to trillingesøskende, Habeku og Nahamiah. Da Magdalenas far fandt ud af, at moderen ventede trillinger, forlod han familien. Magdalenas mor står efterfølgende alene med ansvaret for at forsørge børnene.",
  },
  {
    slug: "daniel-eshen",
    name: "Daniel Eshen",
    born: "03/06/04",
    monthly: 100,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1726-Daniel-2.jpg"),
    story:
      "Daniels mor er alene med otte børn. Daniels far forlod familien, da han fandt ud af, at moderen ventede trillinger. Familien bor i en halvfærdig bygning, som ikke er deres. Moderen sælger mad på gaden, og pengene skal forsørge hele familien.",
  },
  {
    slug: "stella-owusuaa",
    name: "Stella Owusuaa",
    born: "17/12/08",
    monthly: 150,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1714-Stella-2.jpg"),
    story:
      "Stellas forældre er fattige og bor i en halvfærdig bygning, som ikke er deres. Stella har tre søskende, Liane, Stephen og Francis. Moderen er arbejdsløs, og faderen arbejder som landmand. Der er langt fra penge nok til at give børnene en god opvækst, og derfor har From Heart to Hand valgt at hjælpe familien.",
  },
  {
    slug: "liane-konadu",
    name: "Liane Konadu",
    born: "28/07/11",
    monthly: 150,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1721-Liane-2.jpg"),
    story:
      "Lianes forældre er fattige og bor i en halvfærdig bygning, som ikke er deres. Liane har tre søskende: Stella, Stephen og Francis. Moderen er arbejdsløs, og faderen arbejder som landmand. Der er langt fra altid penge nok til at give børnene en god opvækst, og derfor har From Heart to Hand valgt at hjælpe familien.",
  },
  {
    slug: "angela-kobina",
    name: "Angela Kobina",
    born: "14/09/09",
    monthly: 400,
    missing: 0,
    goesTo: "Skolegang, sygesikring, tøj og mad",
    photo: photo("1712-Angela-1.jpg"),
    story:
      "Angelas mor er meget fattig og har svært ved at tage sig af sine fem børn. From Heart to Hand støtter familien økonomisk og gennem rådgivning. Familien har tidligere boet 5 måneder på foreningens center i Ghana. Angela bor i dag fast på centeret og besøger indimellem sin mor.",
  },
  {
    slug: "yaa-akoto",
    name: "Yaa Akoto",
    born: "27/10/01",
    monthly: 200,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1717-Yaa-2.jpg"),
    story:
      "Yaa er ud af en søskendeflok på 7 børn, hvoraf to af børnene er døde på grund af sygdom. Yaa lever med sine 4 søskende og forældre i en meget lille træhytte, hvor halvdelen tidligere blev drevet som bar. Yaas mor er småt begavet, og faderen har alkoholproblemer. Familien lever under meget dårlige vilkår.",
  },
  {
    slug: "yaw-awuah",
    name: "Yaw Awuah",
    born: "2005",
    monthly: 100,
    missing: 0,
    goesTo: "Skolegang, sygesikring, personlige ejendele og medicin",
    photo: photo("1731-Yaw-2-1.jpg"),
    story:
      "Yaw er ud af en søskendeflok på 7 børn, hvoraf to af børnene er døde på grund af sygdom. Yaw lever med sine 4 søskende og forældre i en meget lille træhytte, hvor halvdelen tidligere blev drevet som bar. Yaws mor er småt begavet, og faderen har alkoholproblemer. Familien lever under meget dårlige vilkår. Yaw lider af en kronisk blodsygdom (sickle cell), og foreningen hjælper ham derfor regelmæssigt på hospitalet og sørger for hans medicin.",
  },
  {
    slug: "evans-boakye",
    name: "Evans Boakye",
    born: "16/08/08",
    monthly: 200,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: photo("1718-Evans-2.jpg"),
    story:
      "Evans er ældst ud af en søskendeflok på 7 børn, hvoraf to af børnene er døde på grund af sygdom. Evans lever med sine 4 søskende og forældre i en meget lille træhytte, hvor halvdelen tidligere blev drevet som bar. Evans' mor er småt begavet, og faderen har alkoholproblemer. Familien lever under meget dårlige vilkår.",
  },
  {
    slug: "akwasi-boakye",
    name: "Akwasi Boakye",
    born: "22/05/11",
    monthly: 100,
    missing: 0,
    goesTo: "Skolegang, sygesikring og personlige ejendele",
    photo: null,
    story:
      "Akwasi er yngst ud af en søskendeflok på 7 børn, hvoraf to af børnene er døde på grund af sygdom. Akwasi lever med sine 4 søskende og forældre i en meget lille træhytte, hvor halvdelen tidligere blev drevet som bar. Moren er småt begavet, og faderen har alkoholproblemer. Familien lever under meget dårlige vilkår.",
  },
  {
    slug: "joyce-adugyamfi",
    name: "Joyce Adugyamfi",
    born: "25/12/00",
    monthly: 450,
    missing: 0,
    goesTo: "Skolegang (kostskole), sygesikring og personlige ejendele",
    photo: photo("1723-Joyce-7-1.jpg"),
    story:
      "Joyces forældre efterlod hende ved farmoren, da de ikke selv kunne tage sig af hende. Joyce har indtil 2015 boet med sin halvsøster Erica hos farmoderen i en lille bolig lavet ud af en container, hvor halvdelen fungerer som butik. Familien lever under trange kår, og de har hårdt brug for hjælp. Begge pigerne er nu begyndt på kostskole.",
  },
  {
    slug: "erica-aduhyamfi",
    name: "Erica Aduhyamfi",
    born: "11/01/99",
    monthly: 450,
    missing: 50,
    goesTo: "Skolegang (kostskole), sygesikring og personlige ejendele",
    photo: photo("1724-Erica-3.jpg"),
    story:
      "Ericas forældre efterlod hende ved farmoren, da de ikke selv kunne tage sig af hende. Erica har indtil 2015 boet med sin halvsøster Joyce hos farmoderen i en lille bolig lavet ud af en container, hvor halvdelen fungerer som butik. Familien lever under trange kår, og de har hårdt brug for hjælp. Begge pigerne er nu begyndt på kostskole.",
  },
  {
    slug: "doris-apana",
    name: "Doris Apana",
    born: "1995",
    monthly: 500,
    missing: 0,
    goesTo: "Uddannelse, sygesikring, medicin, mad og personlige ejendele",
    photo: photo("1733-Doris-1.jpg"),
    story:
      "Doris er fra det nordlige Ghana, men flyttede som femtenårig til Kumasi for at få et arbejde. Hun fik arbejde som hushjælp hos en gammel dame. Da damen opdagede, at Doris var gravid, blev hun fyret og blev derfor hjemløs i ottende måned af graviditeten. From Heart to Hand trådte til, og Doris flyttede ind på foreningens center, hvor hun i april 2012 blev mor til Benjamin.\n\nEfter et røveri på centeret i juni 2014 udviklede Doris desværre en depression, som senere udviklede sig til en alvorlig psykotisk lidelse. Doris har det bedre nu, men er stadig påvirket af sygdommen og har hver dag brug for hjælp til at tage sin medicin. Hun startede i januar på teknisk gymnasium på linjen mode og design.",
  },
  {
    slug: "benjamin-apana",
    name: "Benjamin Apana",
    born: "11/04/12",
    monthly: 400,
    missing: 0,
    goesTo: "Skolegang, sygesikring, mad og personlige ejendele",
    photo: photo("1744-Benjamin-2.jpg"),
    story:
      "Benjamins mor var kun 16 år, da hun flyttede ind på foreningens center, en måned før hun fødte Benjamin. Foreningen har hjulpet og støttet hende lige siden, og Benjamin er i dag en velfungerende dreng, som nyder livet på centeret. Benjamin går i børnehave, og moderen går på teknisk gymnasium. De bor fortsat på centeret.",
  },
  {
    slug: "freda-awuni",
    name: "Freda Awuni",
    born: "2006",
    monthly: 200,
    missing: 0,
    goesTo: "Skolegang, sygesikring og tøj",
    photo: photo("1756-Freda-2.jpg"),
    story:
      "Freda kaldes også Mume. Hendes mor sælger æg, og faderen arbejder som lastbilschauffør. Forældrene og deres fem børn har boet under dårlige forhold med kun et værelse. Gennem From Heart to Hand blev der i 2014 skaffet midler til en treværelses lejlighed til familien. Det er svært for faderen at forsørge hele familien, og de har derfor brug for hjælp.",
  },
  {
    slug: "akosua-blessing-awni",
    name: "Akosua Blessing Awni",
    born: "2017",
    monthly: 100,
    missing: 0,
    goesTo: "Hjælp",
    photo: null,
    story:
      "Akosua er født i 2017. Den månedlige støtte er 100 kr. og går til hjælp. Foreningen har endnu ikke lagt et billede eller en længere historie op.",
  },
  {
    slug: "juliana",
    name: "Juliana",
    born: "Ikke oplyst",
    monthly: 300,
    missing: 0,
    goesTo: "Hjælp",
    photo: null,
    story:
      "Juliana støttes med 300 kr. om måneden. Foreningen har endnu ikke lagt et billede eller en længere historie op.",
  },
];

export function getChild(slug: string) {
  return children.find((child) => child.slug === slug) ?? null;
}
