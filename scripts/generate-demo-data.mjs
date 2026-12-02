/**
 * Generator danych demo.
 *
 * Tworzy dwa pliki:
 *   data/demo-messages.json  - surowa odpowiedź w formacie API marketplace'u,
 *                              z policzoną z góry kategorią dla każdej wiadomości
 *   data/insights.json       - policzone z góry rekomendacje dla produktów
 *
 * Uruchomienie: npm run data
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, "..", "data");

const REFERENCE_DATE = new Date("2026-12-02T09:00:00.000Z");

/* ------------------------------------------------------------------ */
/* Deterministyczny generator liczb losowych                          */
/* ------------------------------------------------------------------ */

function mulberry32(seed) {
  let a = seed;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(20261202);

function pickWeighted(weights) {
  const total = weights.reduce((sum, value) => sum + value, 0);
  let roll = rnd() * total;
  for (let i = 0; i < weights.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return i;
  }
  return weights.length - 1;
}

function randomInt(min, max) {
  return min + Math.floor(rnd() * (max - min + 1));
}

/* ------------------------------------------------------------------ */
/* Treści wiadomości                                                  */
/* ------------------------------------------------------------------ */

// Treści nie zawierają nazw produktów: wiadomość jest zawsze powiązana
// z konkretną ofertą, tak jak w API marketplace'u.

const SIZE = {
  "KRT-NORD-01": [
    "Mam 178 cm wzrostu i 96 cm w klatce. Tabela pokazuje tylko obwód klatki, więc nie wiem czy brać L czy XL. Jaka jest długość rękawa w L?",
    "Zamówiłam rozmiar M według tabeli i rękawy są krótsze o dobre 5 cm. Czy w L rękaw jest dłuższy, czy tylko szerzej w barkach?",
    "Czy ta kurtka jest skrojona wąsko? Normalnie noszę L, ale czytam w opiniach, że trzeba brać większy rozmiar.",
    "Potrzebuję kurtki, pod którą zmieści się gruby sweter. Brać swój zwykły rozmiar czy jeden większy?",
    "W opisie nie ma całkowitej długości kurtki. Ile centymetrów ma rozmiar L od karku do dołu?",
    "Dostałam XL i w barkach jest dobrze, ale w pasie wisi. Czy jest wersja bardziej dopasowana w tym rozmiarze?",
    "Jaki rozmiar polecacie przy wzroście 165 cm i wadze 70 kg? Nie chcę kurtki do kolan.",
    "Kupiłem L i nie mogę domknąć zamka na swetrze. Wymiana na XL jest możliwa, czy XL też jest tak wąski?",
    "Tabela rozmiarów podaje 102 cm dla XL, ale nie wiem, czy to obwód kurtki czy ciała. Możecie doprecyzować?",
    "Mam wąskie ramiona i długie ręce. Który rozmiar wybrać, żeby rękawy nie były za krótkie?",
    "Czy rozmiar S będzie dobry na 160 cm wzrostu? Boję się, że kurtka będzie na mnie za długa.",
    "Zamawiam na prezent dla męża, nosi 54 w marynarkach. Który rozmiar z Waszej tabeli temu odpowiada?",
    "Rękawy w M okazały się za długie o 3 cm, reszta pasuje. Czy S ma tę samą szerokość w klatce?",
    "W opisie są tylko S, M, L, XL. Czy gdziekolwiek są podane wymiary płaskie, żebym mógł zmierzyć swoją starą kurtkę?",
    "Dostałam rozmiar M i jest wyraźnie mniejszy niż M z innego Waszego modelu. To normalne?",
    "Przy wzroście 185 cm XL jest wystarczająco długi w tułowiu? Nie chcę, żeby kurtka podjeżdżała.",
    "Czy kaptur w mniejszych rozmiarach też jest regulowany? Pytam, bo rozmiar S wybieram dla córki.",
    "Miałem L, oddałem bo była za ciasna w rękawach, zamówiłem XL i teraz plecy są za szerokie. Który rozmiar jest pośredni?",
    "Jaki jest obwód w pasie w rozmiarze M? W tabeli jest tylko klatka i to mi nie wystarcza.",
    "Czy to model unisex? Jeśli tak, to jaki rozmiar damski odpowiada rozmiarowi M w Waszej tabeli?",
    "Mam 100 cm w klatce, czyli między L a XL. Który rozmiar wybrać, żeby kurtka nie była za obszerna?",
    "Czy długość rękawa różni się między rozmiarami, czy wszystkie mają tyle samo? Na zdjęciach wyglądają identycznie.",
  ],
  "SPD-RIV-02": [
    "W opisie jest tylko rozmiar 32. Ile to centymetrów w pasie i jaka jest wewnętrzna długość nogawki?",
    "Noszę 31 w pasie, a u Was są tylko parzyste rozmiary. Brać 30 czy 32?",
    "Jaka jest długość nogawki w rozmiarze 34? Mam 182 cm wzrostu i boję się, że będą za krótkie.",
    "Zamówiłem 33/32 i w pasie jest dobrze, ale nogawka jest o 4 cm dłuższa niż podana. Możecie sprawdzić?",
    "Czy ten model się rozciąga po kilku dniach noszenia? Zastanawiam się, czy brać swój rozmiar, czy mniejszy.",
    "Slim oznacza wąskie w nogawce czy w pasie? Mam masywne udo i nie wiem, czy ten krój będzie dobry.",
    "Możecie podać wymiary płaskie dla rozmiaru 36? Chcę je porównać z jeansami, które mam w domu.",
    "Dostałem rozmiar 32 i leży jak 30. Czy w tej serii numeracja jest zaniżona?",
    "Czy przy wzroście 170 cm długość 32 będzie za duża? Nie chcę ich skracać.",
  ],
  "SWT-LAN-03": [
    "Ile centymetrów ma szerokość w klatce w rozmiarze L? Wełna często się rozciąga, więc nie wiem, co wybrać.",
    "Czy ten sweter jest luźny czy dopasowany? Przy 100 cm w klatce brać L czy XL?",
    "Rękawy w M są podwinięte na zdjęciu, więc nie widzę realnej długości. Ile wynosi?",
    "Noszę zwykle S, ale wełna po praniu może się zbiec. Brać większy rozmiar na zapas?",
    "Czy rozmiar XL jest tylko szerszy, czy też dłuższy w tułowiu?",
  ],
  "BUT-VRT-04": [
    "Normalnie noszę 43, ale mam szeroką stopę. Czy w tym modelu brać rozmiar większy?",
    "Ile centymetrów ma wkładka w rozmiarze 42? W opisie nie ma żadnych wymiarów.",
    "Zamówiłem 44 i cholewka ciśnie mnie w kostce, choć długość jest dobra. Czy jest wersja szersza?",
    "Czy to numeracja EU? Mam 10 w UK i nie wiem, co to u Was.",
    "Planuję chodzić w grubej skarpecie trekkingowej. Brać pół numeru więcej?",
    "Córka ma 38 w półbutach, ale w trekkingach zwykle 39. Co polecacie w tym modelu?",
    "Dostałam 39 i palce dotykają czubka przy zejściu w dół. Czy 40 będzie za duże na stopę 25 cm?",
  ],
  "SUK-MIL-05": [
    "Jakie wymiary ma modelka ze zdjęć i w jakim rozmiarze jest sfotografowana?",
    "Mam 88 cm w biuście i 74 w pasie. Rozmiar S czy M według Waszej tabeli?",
    "Jaka jest długość sukienki w rozmiarze M, mierzona od ramienia?",
    "Czy ten materiał się rozciąga? Jeśli tak, to brać swój rozmiar czy mniejszy?",
    "Dostałam M i w pasie jest luźno, a w biuście ciasno. Czy jest wersja na większy biust?",
    "Przy wzroście 175 cm sukienka będzie przed kolano czy za? W opisie nie ma długości.",
    "Czy rozmiar L ma szersze rękawy, czy tylko szerszy tułów?",
  ],
  "KSZ-OXF-06": [
    "Czy koszula jest skrojona prosto czy taliowana? Przy obwodzie klatki 104 cm nie wiem, co wybrać.",
    "Ile centymetrów ma obwód szyi w rozmiarze L? Podajecie tylko litery.",
    "Zamówiłem M i rękawy są za długie, a reszta pasuje. Jest wersja z krótszym rękawem?",
    "Możecie podać wymiary płaskie dla każdego rozmiaru? Chcę porównać z koszulą, którą mam.",
    "Czy koszula się zbiega po praniu? Pytam, bo rozmiar L leży dobrze bez zapasu.",
  ],
};

const PARAMS = {
  "LAD-PWC-08": [
    "Czy ta ładowarka obsługuje Power Delivery 3.0? Chcę ładować laptopa, który wymaga 65 W.",
    "Mam laptopa z USB-C, który potrzebuje 60 W. Czy przy podłączonym telefonie w drugim porcie dostanie pełną moc?",
    "Ile wynosi moc na jednym porcie, gdy oba są zajęte? W opisie jest tylko 65 W łącznie.",
    "Czy ładowarka wspiera szybkie ładowanie w standardzie Quick Charge, czy tylko PD?",
    "Potrzebuję ładować tablet 45 W i telefon jednocześnie. Czy to urządzenie to obsłuży?",
    "Czy jest zgodna z laptopem, który w oryginale ma zasilacz 20 V i 3,25 A?",
    "W opisie nie ma informacji, czy w zestawie jest kabel. Jest, czy trzeba kupić osobno?",
    "Czy ta ładowarka zadziała z telefonem, który ma własny standard szybkiego ładowania 66 W?",
    "Ile maksymalnie amperów daje port USB-A? Chcę podłączyć starszą nawigację.",
    "Czy mogę nią ładować konsolę przenośną? Producent konsoli wymaga 15 V.",
    "Jakie napięcia obsługuje port USB-C? Potrzebuję 12 V do routera.",
    "Czy ładowarka ma zabezpieczenie przed przegrzaniem? Chcę ją zostawiać na noc.",
    "Mam laptopa 14 cali z 2023 roku. Czy jest lista potwierdzonych modeli, z którymi ta ładowarka działa?",
    "Czy przy ładowaniu dwóch telefonów każdy dostanie szybkie ładowanie, czy moc dzieli się na pół?",
    "Czy ta ładowarka ma wtyk europejski na stałe, czy wymienne nakładki?",
    "Opis mówi o GaN, ale nie podaje sprawności. Ile mocy traci się na ciepło?",
    "Czy mogę jej używać w samochodzie przez przetwornicę 230 V?",
    "Mam monitor zasilany przez USB-C 60 W. Czy ta ładowarka go uruchomi?",
  ],
  "MON-VIS-09": [
    "Jaka jest częstotliwość odświeżania przy rozdzielczości QHD? W opisie jest tylko przekątna 27 cali.",
    "Czy monitor ma port USB-C z zasilaniem laptopa? Jeśli tak, to ile watów?",
    "Czy podstawa pozwala na regulację wysokości, czy tylko pochylenie?",
    "Jaki jest standard mocowania VESA? Chcę go powiesić na ramieniu.",
    "Czy w zestawie jest kabel DisplayPort, czy tylko HDMI?",
    "Jaka matryca jest w tym modelu? Pytam o kąty widzenia przy pracy z grafiką.",
  ],
  "PWB-VOL-10": [
    "Ile wynosi rzeczywista pojemność po przeliczeniu na 5 V? 20000 mAh to pojemność ogniw.",
    "Czy mogę wziąć ten powerbank do samolotu? Linia pyta o watogodziny, a tej liczby nie ma w opisie.",
    "Czy obsługuje ładowanie zwrotne przez USB-C z mocą 30 W?",
    "Ile razy naładuje telefon z baterią 4500 mAh?",
    "Czy powerbank ładuje się i oddaje prąd jednocześnie?",
    "Jaką moc wyjściową ma port USB-C? Chcę ładować tablet.",
  ],
  "SMW-PLS-11": [
    "Czy zegarek działa z Androidem 12? Aplikacja w sklepie pisze o wersji 10 i nowszej.",
    "Jaki jest czas pracy przy cały czas włączonym pomiarze pulsu?",
    "Czy zegarek ma wbudowany GPS, czy korzysta z telefonu?",
    "Czy mogę pływać z tym zegarkiem w basenie? W opisie jest tylko wodoodporność, bez klasy.",
    "Czy paski są wymienne i jaką mają szerokość?",
    "Czy powiadomienia z komunikatorów można czytać na ekranie, czy widać tylko ikonę?",
  ],
  "LMP-LUM-12": [
    "Jaką temperaturę barwową mają poszczególne tryby? W opisie są tylko nazwy trybów.",
    "Ile lumenów daje lampka na najwyższym ustawieniu?",
    "Jakie wymiary ma podstawa? Mam wąskie biurko i muszę wiedzieć, czy się zmieści.",
    "Czy lampka pamięta ostatnie ustawienie po wyłączeniu?",
  ],
  "SLU-AUR-07": [
    "Ile godzin grają na jednym ładowaniu z włączoną redukcją szumów?",
    "Czy obsługują kodek AAC przy połączeniu z telefonem?",
    "Czy mogę je podłączyć do dwóch urządzeń jednocześnie?",
    "Jaką wersję Bluetooth mają te słuchawki? W opisie nie ma tej informacji.",
  ],
  odziez: [
    "Z jakiego materiału jest ten produkt? W opisie jest tylko informacja o składzie podszewki.",
    "Czy można prać w pralce w 30 stopniach, czy tylko czyszczenie chemiczne?",
    "Czy ten kolor na zdjęciu jest wierny? Na dwóch fotografiach wygląda inaczej.",
    "Czy produkt jest szyty w Europie? Pytam o kraj produkcji, bo nie ma go w opisie.",
    "Jak materiał zachowuje się po kilku praniach? Nie chcę, żeby stracił kolor.",
    "Czy produkt ma metkę ze składem? Mam uczulenie na wełnę i muszę to sprawdzić przed zakupem.",
    "Czy do tego produktu dołączacie instrukcję pielęgnacji w języku polskim?",
  ],
};

const DAMAGE = {
  "SLU-AUR-07": [
    "Paczka przyszła w kopercie bąbelkowej i etui było zgniecione. Jedna słuchawka nie trzyma się w gniazdku.",
    "Pudełko dotarło załamane w dwóch rogach, etui ma pęknięcie na zawiasie. Proszę o wymianę.",
    "Przesyłka była wgnieciona, w środku pęknięte etui i zadrapana obudowa prawej słuchawki.",
    "Kurier zostawił kopertę w skrzynce, pudełko w środku było spłaszczone i etui się nie domyka.",
    "Słuchawki dojechały z pęknięciem na pokrywie etui. Działają, ale nie chcę plastiku z pęknięciem.",
    "Koperta była rozerwana z boku, etui porysowane. Zgłaszam szkodę w transporcie.",
    "W paczce było tylko owinięcie folią, pudełko doszło zmiażdżone. Lewa słuchawka nie ładuje się w etui.",
    "Odebrałem paczkę i od razu było widać wgniecenie. Po otwarciu okazało się, że etui ma złamany styk ładowania.",
    "Przesyłka przyszła razem z ciężkim produktem w jednym kartonie i pudełko słuchawek zostało zgniecione.",
    "Etui pęknięte w miejscu zawiasu, pokrywa odpada. Zdjęcia mogę przesłać mailem.",
    "Dostałam paczkę z wgniecioną kopertą, w środku etui ma głębokie zadrapania i luz w pokrywie.",
    "Pudełko było przebite na wylot, prawdopodobnie czymś ostrym. Etui w środku ma dziurę.",
    "Przesyłka dojechała zmoczona, pudełko rozmiękło, etui w środku ma ślady wody.",
    "Paczka wyglądała dobrze z zewnątrz, ale w środku nie było żadnego wypełnienia i etui ma pęknięcie.",
    "Zamówienie drugi raz z rzędu dotarło ze zgniecionym pudełkiem. Proszę o inny sposób pakowania.",
    "Kurier wrzucił paczkę przez furtkę. Etui jest rozbite, słuchawki rozsypały się w środku.",
    "Opakowanie było za duże, słuchawki swobodnie w nim latały i etui doszło porysowane.",
    "Etui ma odkształconą pokrywę i nie domyka się magnesem. Paczka była wgnieciona od spodu.",
  ],
  "MON-VIS-09": [
    "Monitor przyszedł w oryginalnym pudełku bez dodatkowego kartonu. Róg obudowy jest wgnieciony.",
    "Na matrycy jest pęknięcie od narożnika, pudełko było załamane w tym samym miejscu.",
    "Karton był przebity, stopka monitora ma zadrapanie i wgniecenie.",
    "Paczka dotarła bez narożników ochronnych, ekran ma rysę przez całą szerokość.",
    "Monitor dojechał z odgiętą ramką u dołu. Pudełko było oklejone taśmą w kilku miejscach.",
    "Po rozpakowaniu widać pęknięcie w okolicy portów. Pudełko miało ślad uderzenia.",
    "Przesyłka przyszła przewrócona na bok, mimo oznaczenia. Obudowa jest wgnieciona.",
  ],
  "KRT-NORD-01": [
    "Paczka przyszła rozerwana, kurtka ma brudny rękaw i zaciągnięty materiał.",
    "Przesyłka była zmoczona, kurtka w środku ma plamy po wodzie i zapach wilgoci.",
  ],
  "LAD-PWC-08": [
    "Pudełko było zgniecione, obudowa ładowarki ma pęknięcie przy wtyku.",
    "Koperta przyszła rozerwana, nakładka na wtyk się wyłamała.",
    "Ładowarka dojechała z odgiętym bolcem. Paczka miała wyraźne ślady uderzenia.",
  ],
  "PWB-VOL-10": [
    "Powerbank doszedł z wgniecioną obudową, port USB-C jest krzywy.",
    "Paczka była zmiażdżona, powerbank ma odstającą klapkę i nie ładuje się.",
  ],
  "LMP-LUM-12": [
    "Lampka przyszła ze złamanym ramieniem, pudełko było załamane.",
    "Klosz dotarł pęknięty. W paczce nie było żadnego wypełnienia.",
    "Podstawa jest wgnieciona, karton miał dziurę w tym samym miejscu.",
  ],
};

const QUALITY = {
  "KRT-NORD-01": [
    "Po trzech tygodniach noszenia zamek zaczął się zacinać w dolnej części.",
    "Szwy przy kieszeni zaczęły się pruć po dwóch tygodniach. Proszę o informację o reklamacji.",
    "Materiał przemaka przy dłuższym deszczu, choć opis mówi o wodoodporności.",
    "Puch wychodzi przez szwy na rękawie. Czy to podstawa do reklamacji?",
    "Zatrzask kaptura odpadł po pierwszym tygodniu. Chcę zgłosić reklamację.",
  ],
  "SWT-LAN-03": [
    "Po pierwszym praniu sweter mocno się mechuje, mimo że prałam w 30 stopniach.",
    "Sweter zbiegł się o dwa rozmiary po praniu zgodnie z metką. Zgłaszam reklamację.",
    "Wełna kłuje bardziej, niż wynika z opisu. Czy mogę zwrócić z powodu wady?",
    "Po dwóch tygodniach noszenia na rękawie powstała dziura w splocie.",
    "Kolor zafarbował resztę prania, choć metka mówi o praniu z podobnymi kolorami.",
    "Sweter mechuje się tak mocno, że po tygodniu wygląda na stary. Czy to normalne dla tego splotu?",
  ],
  "BUT-VRT-04": [
    "Po miesiącu chodzenia podeszwa zaczęła się odklejać przy czubku.",
    "Membrana przecieka po godzinie w mokrej trawie, a opis mówi o wodoodporności.",
    "Oczko na sznurówkę wyłamało się po dwóch tygodniach.",
    "Wkładka zaczęła się rozpadać po kilku wyjściach. Chcę reklamować.",
    "Szew przy języku puścił po trzech tygodniach używania.",
  ],
  "SLU-AUR-07": [
    "Lewa słuchawka cichnie po kilku minutach. Reset nie pomaga.",
    "Po dwóch tygodniach prawa słuchawka przestała się ładować w etui.",
    "Redukcja szumów działa tylko w jednej słuchawce. Zgłaszam reklamację.",
    "Słuchawki rozłączają się co kilka minut, telefon jest w kieszeni. Proszę o wymianę.",
    "Czas pracy spadł do dwóch godzin po miesiącu używania.",
  ],
  "SPD-RIV-02": [
    "Szew na wewnętrznej stronie nogawki puścił po tygodniu noszenia.",
    "Guzik odpadł przy pierwszym użyciu. Chcę zgłosić reklamację.",
    "Materiał przetarł się na kolanie po miesiącu. To nie powinno się zdarzyć tak szybko.",
    "Po praniu jeansy straciły kolor i poplamiły jasny ręcznik.",
  ],
  "MON-VIS-09": [
    "Na jasnym tle widzę trzy martwe piksele w prawym dolnym rogu.",
    "Monitor migocze przy 60 Hz przez HDMI. Zmiana kabla nie pomogła.",
    "Podświetlenie jest wyraźnie jaśniejsze przy dolnej krawędzi. Czy to podlega reklamacji?",
    "Po godzinie pracy monitor sam się wyłącza i włącza. Proszę o wymianę.",
  ],
  "LAD-PWC-08": [
    "Ładowarka grzeje się bardzo mocno przy 65 W i wyłącza po kilku minutach.",
    "Po dwóch tygodniach port USB-C przestał ładować. Zgłaszam reklamację.",
    "Ładowarka buczy przy podłączonym laptopie. Czy to normalne?",
    "Obudowa zaczęła się rozchodzić na łączeniu po miesiącu używania.",
  ],
  "PWB-VOL-10": [
    "Powerbank ładuje telefon tylko do 60 procent i się wyłącza.",
    "Po miesiącu powerbank trzyma połowę pierwotnej pojemności.",
    "Obudowa się wybrzuszyła. Czy można to bezpiecznie odesłać?",
    "Diody pokazują pełne naładowanie, ale urządzenie nie oddaje prądu.",
  ],
  "SMW-PLS-11": [
    "Pomiar pulsu pokazuje wartości o 20 uderzeń wyższe niż opaska, którą mam od lat.",
    "Po dwóch tygodniach ekran przestał reagować na dotyk w górnej części.",
    "Zegarek rozłącza się z telefonem kilka razy dziennie.",
    "Pasek pękł przy zapięciu po miesiącu noszenia. Chcę zgłosić reklamację.",
    "Bateria trzyma dwa dni, a w opisie jest siedem. Czy to wada egzemplarza?",
  ],
  "SUK-MIL-05": [
    "Zamek na plecach zaciął się przy pierwszym przymierzeniu.",
    "Po praniu materiał się pogniótł i nie daje się wyprasować, mimo zaleceń z metki.",
    "Szew pod pachą puścił po jednym wieczorze.",
  ],
  "KSZ-OXF-06": [
    "Guzik przy kołnierzu odpadł po pierwszym praniu.",
    "Materiał zmechował się na kołnierzu po dwóch tygodniach.",
  ],
  "LMP-LUM-12": [
    "Lampka miga na najniższym ustawieniu jasności.",
    "Przycisk trybów przestał reagować po tygodniu używania.",
  ],
};

const STATUS_TEXTS = [
  "Zamówienie złożyłem w poniedziałek, numer przesyłki nadal nie działa w śledzeniu. Kiedy paczka wyjdzie z magazynu?",
  "Czy mogę prosić o numer listu przewozowego? Status zamówienia od dwóch dni jest bez zmian.",
  "Minęło pięć dni roboczych i nic się nie zmieniło w statusie. Co dalej?",
  "Kurier nie dostarczył paczki w zapowiedzianym terminie. Gdzie teraz jest przesyłka?",
  "Zamówienie pokazuje status wysłane, ale śledzenie nie znajduje numeru.",
  "Czy paczka dotrze przed weekendem? Potrzebuję jej na sobotę.",
  "Chciałbym zmienić adres dostawy, paczka jeszcze nie została wysłana.",
  "Dostałem powiadomienie o dostawie, ale paczki nie było pod drzwiami ani u sąsiada.",
  "Czy wysyłka jest realizowana tego samego dnia przy zamówieniu do południa?",
  "Przesyłka utknęła w sortowni od trzech dni. Możecie sprawdzić u przewoźnika?",
  "Czy mogę odebrać zamówienie w punkcie zamiast od kuriera? Jeszcze nie zostało wysłane.",
  "Zamówienie złożone tydzień temu, status nadal w przygotowaniu. Czy produkt jest na stanie?",
  "Kiedy dokładnie paczka zostanie przekazana kurierowi?",
  "Śledzenie pokazuje dostarczono, ale nic nie dostałam. Proszę o wyjaśnienie.",
  "Czy paczkę można przekierować do automatu paczkowego po wysyłce?",
  "Zapłaciłem przelewem wczoraj, czy płatność została zaksięgowana?",
  "Czy obie pozycje z zamówienia są w jednej paczce, czy przyjdą osobno?",
  "Przesyłka miała być dzisiaj, kurier zmienił termin bez informacji. Możecie to sprawdzić?",
  "Chcę dopisać do zamówienia numer telefonu do powiadomień od kuriera.",
  "Ile zwykle trwa wysyłka do mniejszej miejscowości?",
  "Status zmienił się na zwrot do nadawcy, a ja nic nie odsyłałem. Co się stało?",
  "Czy mogę dostać fakturę przed dostawą paczki?",
  "Zamówienie zostało rozdzielone na dwie przesyłki. Kiedy przyjdzie druga?",
  "Czekam od dziewięciu dni. Czy mogę anulować zamówienie, jeśli jeszcze nie wyszło?",
  "Czy wysyłacie w pudełku bez nadruku? Paczka jest na prezent.",
  "Numer śledzenia działa, ale od wczoraj nie ma nowych skanów.",
  "Kurier próbował dostarczyć, gdy nie było mnie w domu. Jak ustalić nowy termin?",
  "Czy paczka zostanie wysłana jeszcze dzisiaj, jeśli dopłacę do szybszej dostawy?",
  "Zamówienie z promocji, status bez zmian od trzech dni. Czy to opóźnienie magazynowe?",
  "Chcę zmienić sposób dostawy z kuriera na punkt odbioru.",
  "Czy mogę śledzić przesyłkę na stronie przewoźnika, czy tylko u Was?",
  "Paczka wróciła do Was z powodu złego adresu. Jak ustalić ponowną wysyłkę?",
  "Dostawa miała być w dwa dni, a mija szósty. Proszę o aktualny status.",
  "Czy w sobotę realizujecie dostawy?",
  "Czy zamówienie zostało już spakowane? Chciałbym dodać jeszcze jedną rzecz.",
  "Przesyłka jest oznaczona jako doręczona do punktu, ale punkt jej nie ma.",
  "Złożyłam zamówienie jako gość i nie mam podglądu statusu. Możecie napisać, co się dzieje?",
  "Czy paczka ma ubezpieczenie? Pytam przed wysyłką.",
  "Proszę o potwierdzenie, że zamówienie zostało przyjęte. Nie dostałem maila.",
  "Kiedy dostanę numer do śledzenia? Status jest wysłane od wczoraj.",
  "Czy mogę odebrać zamówienie osobiście w Waszym magazynie?",
  "Przesyłka zaginęła po skanie w sortowni. Jak zgłosić reklamację do przewoźnika?",
  "Zamówiłem dwa produkty, przyszła tylko jedna paczka. Gdzie druga?",
  "Czy wysyłka zagraniczna jest możliwa i ile trwa?",
  "Dostawa była zapowiedziana na dzisiaj rano, nikt nie przyjechał.",
  "Status pokazuje opóźnienie. Czy możecie podać realny termin?",
  "Czy paczka będzie wymagała podpisu przy odbiorze?",
  "Czy mogę zmienić dane do faktury przed wysyłką zamówienia?",
  "Dostałem SMS o opłacie celnej. Czy to dotyczy mojego zamówienia?",
  "Przesyłka ma status w drodze od pięciu dni bez zmiany lokalizacji.",
  "Zamówienie miało być wysłane w 24 godziny, minęły trzy dni.",
];

const OTHER_TEXTS = [
  "Czy wystawiacie fakturę na firmę z numerem NIP? Zamówienie było na osobę prywatną.",
  "Chciałbym kupić dziesięć sztuk na firmę. Czy jest rabat przy większej ilości?",
  "Czy produkt będzie znów dostępny w kolorze granatowym?",
  "Czy prowadzicie sprzedaż hurtową dla punktów stacjonarnych?",
];

/* ------------------------------------------------------------------ */
/* Produkty i rozkład wiadomości                                      */
/* ------------------------------------------------------------------ */

const products = [
  {
    sku: "KRT-NORD-01",
    title: "Kurtka zimowa Nordica",
    department: "odziez",
    mix: { rozmiar: 20, jakosc_reklamacja: 4, status_przesylki: 5, uszkodzenie_transport: 1, parametry: 2 },
    trend: { rozmiar: [1, 3, 5] },
  },
  {
    sku: "SPD-RIV-02",
    title: "Jeansy Rivet Slim",
    department: "odziez",
    mix: { rozmiar: 7, status_przesylki: 4, jakosc_reklamacja: 3, parametry: 2 },
  },
  {
    sku: "SWT-LAN-03",
    title: "Sweter wełniany Lanova",
    department: "odziez",
    mix: { jakosc_reklamacja: 5, rozmiar: 3, status_przesylki: 4, parametry: 2 },
    trend: { jakosc_reklamacja: [1, 2, 3] },
  },
  {
    sku: "BUT-VRT-04",
    title: "Buty trekkingowe Vertex",
    department: "odziez",
    mix: { rozmiar: 5, jakosc_reklamacja: 4, status_przesylki: 4, parametry: 2 },
  },
  {
    sku: "SUK-MIL-05",
    title: "Sukienka Mila",
    department: "odziez",
    mix: { rozmiar: 5, status_przesylki: 3, jakosc_reklamacja: 2, parametry: 2 },
  },
  {
    sku: "KSZ-OXF-06",
    title: "Koszula Oxford Basic",
    department: "odziez",
    mix: { rozmiar: 3, status_przesylki: 3, jakosc_reklamacja: 1, parametry: 2 },
  },
  {
    sku: "SLU-AUR-07",
    title: "Słuchawki bezprzewodowe Aurio X2",
    department: "elektronika",
    mix: { uszkodzenie_transport: 16, status_przesylki: 5, jakosc_reklamacja: 4, parametry: 3 },
  },
  {
    sku: "LAD-PWC-08",
    title: "Ładowarka GaN 65W PowerCube",
    department: "elektronika",
    mix: { parametry: 16, status_przesylki: 4, jakosc_reklamacja: 3, uszkodzenie_transport: 2, inne: 1 },
    trend: { parametry: [1, 2, 4] },
  },
  {
    sku: "MON-VIS-09",
    title: "Monitor 27 cali Visio QHD",
    department: "elektronika",
    mix: { uszkodzenie_transport: 6, parametry: 5, status_przesylki: 4, jakosc_reklamacja: 3 },
  },
  {
    sku: "PWB-VOL-10",
    title: "Powerbank Volta 20000",
    department: "elektronika",
    mix: { parametry: 5, status_przesylki: 4, jakosc_reklamacja: 3, uszkodzenie_transport: 1 },
  },
  {
    sku: "SMW-PLS-11",
    title: "Smartwatch Pulsar S3",
    department: "elektronika",
    mix: { parametry: 5, jakosc_reklamacja: 4, status_przesylki: 4, inne: 1 },
  },
  {
    sku: "LMP-LUM-12",
    title: "Lampka biurkowa Lumen Arc",
    department: "elektronika",
    mix: { parametry: 3, status_przesylki: 3, uszkodzenie_transport: 2, jakosc_reklamacja: 1 },
  },
];

/* ------------------------------------------------------------------ */
/* Rekomendacje policzone z góry                                      */
/* ------------------------------------------------------------------ */

const insightsByProduct = {
  "KRT-NORD-01": {
    mainCause: "rozmiar",
    headline: "Uzupełnij tabelę rozmiarów o długości",
    recommendation:
      "Tabela rozmiarów podaje tylko obwód klatki piersiowej. Dodaj długość rękawa i całkowitą długość kurtki dla każdego rozmiaru, wymiary płaskie oraz zdanie o tym, że krój jest dopasowany i pod gruby sweter warto wybrać rozmiar większy.",
    reductionFactor: 0.6,
  },
  "SLU-AUR-07": {
    mainCause: "uszkodzenie_transport",
    headline: "Zmień opakowanie wysyłkowe",
    recommendation:
      "Etui jedzie w kopercie bąbelkowej. Zapakuj je w karton z wkładką dopasowaną do pudełka, oznacz paczkę jako delikatną i zablokuj w magazynie łączenie tej pozycji z ciężkimi produktami w jednej przesyłce.",
    reductionFactor: 0.65,
  },
  "LAD-PWC-08": {
    mainCause: "parametry",
    headline: "Dodaj tabelę mocy i zgodności",
    recommendation:
      "Opis nie podaje standardów ładowania ani mocy na jednym porcie przy dwóch podłączonych urządzeniach. Dodaj tabelę: port, obsługiwane napięcia, moc maksymalna, moc przy obu portach zajętych, oraz listę potwierdzonych modeli laptopów i telefonów.",
    reductionFactor: 0.7,
  },
  "MON-VIS-09": {
    mainCause: "uszkodzenie_transport",
    headline: "Dodaj karton zbiorczy i narożniki",
    recommendation:
      "Monitor jedzie w oryginalnym pudełku producenta bez opakowania zbiorczego. Dodaj zewnętrzny karton i narożniki ochronne, a w opisie wskaż, jak zgłosić uszkodzenie przy odbiorze.",
    reductionFactor: 0.5,
  },
  "SPD-RIV-02": {
    mainCause: "rozmiar",
    headline: "Podaj wymiary w centymetrach",
    recommendation:
      "W ofercie jest tylko rozmiar producenta. Dodaj obwód pasa i wewnętrzną długość nogawki w centymetrach dla każdego rozmiaru oraz zdjęcie metki z wymiarami.",
    reductionFactor: 0.55,
  },
  "SWT-LAN-03": {
    mainCause: "jakosc_reklamacja",
    headline: "Opisz pielęgnację wełny",
    recommendation:
      "Reklamacje dotyczą mechowania i zbiegania po pierwszym praniu. Dodaj do opisu i do wkładki w paczce instrukcję prania wełny oraz informację, że splot mechuje się w pierwszym okresie użytkowania.",
    reductionFactor: 0.45,
  },
  "BUT-VRT-04": {
    mainCause: "rozmiar",
    headline: "Dodaj szerokość i długość wkładki",
    recommendation:
      "Buty mają wąską cholewkę przy standardowej numeracji. Dodaj informację o szerokości, siatkę przeliczeniową EU i UK oraz długość wkładki w centymetrach dla każdego rozmiaru.",
    reductionFactor: 0.5,
  },
  "SUK-MIL-05": {
    mainCause: "rozmiar",
    headline: "Podaj wymiary modelki i wymiary płaskie",
    recommendation:
      "Zdjęcia są wyłącznie na jednej sylwetce. Dodaj wzrost i wymiary modelki wraz z rozmiarem, który ma na sobie, oraz wymiary płaskie i długość całkowitą dla każdego rozmiaru.",
    reductionFactor: 0.5,
  },
  "PWB-VOL-10": {
    mainCause: "parametry",
    headline: "Podaj pojemność realną i watogodziny",
    recommendation:
      "Brakuje pojemności po przeliczeniu na 5 V i wartości w watogodzinach, o którą pytają linie lotnicze. Dodaj oba parametry oraz moc wyjściową każdego portu.",
    reductionFactor: 0.55,
  },
  "SMW-PLS-11": {
    mainCause: "parametry",
    headline: "Dopisz zgodność i czas pracy",
    recommendation:
      "Pytania dotyczą zgodności z telefonem i czasu pracy przy włączonym pomiarze pulsu. Dodaj listę wspieranych wersji Androida i iOS oraz dwa warianty czasu pracy: podstawowy i z pomiarem ciągłym.",
    reductionFactor: 0.5,
  },
  "KSZ-OXF-06": {
    mainCause: "rozmiar",
    headline: "Dodaj wymiary płaskie i krój",
    recommendation:
      "Oferta podaje tylko rozmiary literowe. Dodaj wymiary płaskie dla każdego rozmiaru, obwód szyi oraz informację, czy koszula jest skrojona prosto czy taliowana.",
    reductionFactor: 0.45,
  },
  "LMP-LUM-12": {
    mainCause: "parametry",
    headline: "Uzupełnij parametry światła",
    recommendation:
      "Opis wymienia nazwy trybów bez wartości. Dodaj temperaturę barwową w kelwinach dla każdego trybu, strumień świetlny w lumenach i wymiary podstawy.",
    reductionFactor: 0.45,
  },
};

/* ------------------------------------------------------------------ */
/* Składanie wiadomości                                               */
/* ------------------------------------------------------------------ */

const WINDOWS = [
  ["2026-09-03", "2026-10-02"],
  ["2026-10-03", "2026-11-01"],
  ["2026-11-02", "2026-12-01"],
];

const CHANNEL_WEIGHTS = {
  uszkodzenie_transport: { MARKETPLACE: 4, EMAIL: 5, SHOP: 2 },
  rozmiar: { MARKETPLACE: 6, EMAIL: 2, SHOP: 3 },
  status_przesylki: { MARKETPLACE: 5, EMAIL: 3, SHOP: 2 },
  parametry: { MARKETPLACE: 6, EMAIL: 2, SHOP: 3 },
  jakosc_reklamacja: { MARKETPLACE: 3, EMAIL: 6, SHOP: 2 },
  inne: { MARKETPLACE: 2, EMAIL: 5, SHOP: 2 },
};

const used = new Map();

function drawFrom(poolKey, pool) {
  if (!used.has(poolKey)) used.set(poolKey, new Set());
  const taken = used.get(poolKey);
  if (taken.size >= pool.length) {
    throw new Error(`Pula tekstów "${poolKey}" wyczerpana (${pool.length} pozycji).`);
  }
  let index;
  do {
    index = Math.floor(rnd() * pool.length);
  } while (taken.has(index));
  taken.add(index);
  return pool[index];
}

function textFor(product, category) {
  if (category === "rozmiar") {
    return drawFrom(`size:${product.sku}`, SIZE[product.sku]);
  }
  if (category === "uszkodzenie_transport") {
    return drawFrom(`damage:${product.sku}`, DAMAGE[product.sku]);
  }
  if (category === "parametry") {
    const pool = PARAMS[product.sku];
    if (pool) return drawFrom(`params:${product.sku}`, pool);
    return drawFrom(`params:${product.department}:${product.sku}`, PARAMS[product.department]);
  }
  if (category === "jakosc_reklamacja") {
    return drawFrom(`quality:${product.sku}`, QUALITY[product.sku]);
  }
  if (category === "status_przesylki") {
    return drawFrom("status", STATUS_TEXTS);
  }
  return drawFrom("other", OTHER_TEXTS);
}

function dateFor(product, category) {
  const weights = (product.trend && product.trend[category]) || [1, 1, 1];
  const windowIndex = pickWeighted(weights);
  const [from, to] = WINDOWS[windowIndex];
  const start = Date.parse(`${from}T00:00:00.000Z`);
  const end = Date.parse(`${to}T00:00:00.000Z`);
  const day = start + Math.floor(rnd() * ((end - start) / 86400000 + 1)) * 86400000;
  return new Date(day + randomInt(7, 20) * 3600000 + randomInt(0, 59) * 60000);
}

function channelFor(category) {
  const weights = CHANNEL_WEIGHTS[category];
  const codes = Object.keys(weights);
  return codes[pickWeighted(codes.map((code) => weights[code]))];
}

function stateFor(date) {
  const ageDays = (REFERENCE_DATE.getTime() - date.getTime()) / 86400000;
  if (ageDays > 21) return rnd() < 0.92 ? "CLOSED" : "IN_PROGRESS";
  if (ageDays > 7) return rnd() < 0.6 ? "CLOSED" : "IN_PROGRESS";
  return rnd() < 0.45 ? "NEW" : "IN_PROGRESS";
}

const CONFIDENCE_BY_CATEGORY = {
  uszkodzenie_transport: [0.9, 0.98],
  rozmiar: [0.88, 0.97],
  status_przesylki: [0.91, 0.99],
  parametry: [0.85, 0.96],
  jakosc_reklamacja: [0.82, 0.95],
  inne: [0.7, 0.86],
};

const records = [];

for (const product of products) {
  for (const [category, count] of Object.entries(product.mix)) {
    for (let i = 0; i < count; i += 1) {
      const date = dateFor(product, category);
      const [lo, hi] = CONFIDENCE_BY_CATEGORY[category];
      records.push({
        created_at: date.toISOString(),
        channel_code: channelFor(category),
        offer: {
          sku: product.sku,
          title: product.title,
          department: product.department,
        },
        body: textFor(product, category),
        state: stateFor(date),
        classification: {
          category,
          confidence: Number((lo + rnd() * (hi - lo)).toFixed(2)),
          model_revision: "demo-precomputed-1",
        },
      });
    }
  }
}

records.sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));

const withIds = records.map((record, index) => ({
  message_id: `MSG-2026-${String(index + 1).padStart(4, "0")}`,
  ...record,
}));

const payload = {
  provider: "demo-marketplace",
  api_version: "1.0",
  generated_at: REFERENCE_DATE.toISOString(),
  page: {
    number: 1,
    size: withIds.length,
    total_items: withIds.length,
    total_pages: 1,
  },
  catalog: products.map((product) => ({
    sku: product.sku,
    title: product.title,
    department: product.department,
  })),
  data: withIds,
};

const insights = {
  generated_at: REFERENCE_DATE.toISOString(),
  method: "policzone z góry dla danych demo",
  products: insightsByProduct,
};

mkdirSync(dataDir, { recursive: true });
writeFileSync(join(dataDir, "demo-messages.json"), `${JSON.stringify(payload, null, 2)}\n`, "utf8");
writeFileSync(join(dataDir, "insights.json"), `${JSON.stringify(insights, null, 2)}\n`, "utf8");

const byCategory = {};
for (const record of withIds) {
  byCategory[record.classification.category] = (byCategory[record.classification.category] || 0) + 1;
}

console.log(`Zapisano ${withIds.length} wiadomości.`);
console.log("Rozkład kategorii:", byCategory);
