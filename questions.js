/* ROAST ROYALE question bank. Exposes window.TriviaQuestions. */
(function () {
  'use strict';

  // Each row: [difficulty, question, correct answer, wrong, wrong, wrong].
  // Difficulty 1 = warm-up, 2 = solid, 3 = final-round hard.
  var pop = [
    [1, 'In "The Lion King", what kind of animal is Pumbaa?', 'Warthog', 'Wild boar', 'Hippopotamus', 'Tapir'],
    [1, 'What is the name of the coffee shop in "Friends"?', 'Central Perk', 'Monk\'s Café', 'Café Nervosa', 'MacLaren\'s'],
    [1, 'Which band released the album "Abbey Road"?', 'The Beatles', 'The Rolling Stones', 'The Who', 'Pink Floyd'],
    [1, 'Which school does Harry Potter attend?', 'Hogwarts', 'Durmstrang', 'Beauxbatons', 'Ilvermorny'],
    [1, 'What is the name of the toy cowboy in "Toy Story"?', 'Woody', 'Buzz', 'Rex', 'Stinky Pete'],
    [1, 'Which singer is nicknamed "Queen Bey"?', 'Beyoncé', 'Rihanna', 'Adele', 'Lady Gaga'],
    [1, 'In which fictional city does Batman fight crime?', 'Gotham City', 'Metropolis', 'Star City', 'Central City'],
    [1, 'What colour pill does Neo swallow in "The Matrix"?', 'Red', 'Blue', 'Green', 'White'],
    [1, 'What does SpongeBob SquarePants do for a living?', 'Fry cook', 'Lifeguard', 'Cashier', 'Driving instructor'],
    [1, 'Which actor plays Iron Man in the 2008 film "Iron Man"?', 'Robert Downey Jr.', 'Chris Evans', 'Mark Ruffalo', 'Jeremy Renner'],
    [1, 'Which video game hero rescues Princess Peach?', 'Mario', 'Link', 'Sonic', 'Kirby'],
    [1, 'What is the surname of TV family Homer, Marge, Bart, Lisa and Maggie?', 'Simpson', 'Griffin', 'Belcher', 'Smith'],
    [1, 'Which 2013 Disney film features the song "Let It Go"?', 'Frozen', 'Moana', 'Tangled', 'Brave'],
    [2, 'Who directed "Jurassic Park"?', 'Steven Spielberg', 'James Cameron', 'George Lucas', 'Ridley Scott'],
    [2, 'What chemistry teacher becomes a drug lord in "Breaking Bad"?', 'Walter White', 'Saul Goodman', 'Hank Schrader', 'Gus Fring'],
    [2, 'Which Taylor Swift album shares its name with the year she was born?', '1989', '1987', '1991', '1986'],
    [2, 'In "Stranger Things", what is the name of the town where the kids live?', 'Hawkins', 'Derry', 'Riverdale', 'Sunnydale'],
    [2, 'Which film won Best Picture at the Academy Awards ceremony held in February 2020?', 'Parasite', '1917', 'Joker', 'Once Upon a Time in Hollywood'],
    [2, 'Who played Jack Dawson in "Titanic"?', 'Leonardo DiCaprio', 'Brad Pitt', 'Matt Damon', 'Johnny Depp'],
    [2, 'What is the name of the kingdom ruled by Black Panther?', 'Wakanda', 'Genosha', 'Latveria', 'Sokovia'],
    [2, 'Which South Korean group released the song "Dynamite" in 2020?', 'BTS', 'EXO', 'BIGBANG', 'SEVENTEEN'],
    [2, 'In "The Hunger Games", which district is Katniss from?', 'District 12', 'District 11', 'District 13', 'District 7'],
    [2, 'Which paper company employs Michael Scott in "The Office" (US)?', 'Dunder Mifflin', 'Wernham Hogg', 'Initech', 'Staples'],
    [2, 'Who sang the theme song for the James Bond film "Skyfall"?', 'Adele', 'Sam Smith', 'Billie Eilish', 'Shirley Bassey'],
    [2, 'What is the name of the Mandalorian\'s small green companion?', 'Grogu', 'Yaddle', 'Wicket', 'Babu Frik'],
    [2, 'Which musical follows a US founding father through rap and song?', 'Hamilton', '1776', 'Rent', 'In the Heights'],
    [2, 'Which artist released the 1982 album "Thriller"?', 'Michael Jackson', 'Prince', 'Lionel Richie', 'Stevie Wonder'],
    [2, 'What sport is at the centre of the TV comedy "Ted Lasso"?', 'Soccer', 'Rugby', 'Cricket', 'Ice hockey'],
    [3, 'What is the name of the hotel in Stanley Kubrick\'s "The Shining"?', 'The Overlook', 'The Stanley', 'The Dolphin', 'The Bates'],
    [3, 'Which actor voiced Darth Vader in the original "Star Wars" trilogy?', 'James Earl Jones', 'David Prowse', 'Peter Cushing', 'Alec Guinness'],
    [3, 'What was the first feature-length film released by Pixar after "Toy Story"?', 'A Bug\'s Life', 'Monsters, Inc.', 'Toy Story 2', 'Finding Nemo'],
    [3, 'Which film was the first animated feature nominated for the Best Picture Oscar?', 'Beauty and the Beast', 'Snow White and the Seven Dwarfs', 'The Lion King', 'Up'],
    [3, 'What was the first music video ever shown on MTV in 1981?', 'Video Killed the Radio Star', 'Take On Me', 'Rapture', 'Money for Nothing'],
    [3, 'In "Pulp Fiction", what is the combination of the briefcase lock?', '666', '777', '123', '911'],
    [3, 'Which Beatles drummer was replaced by Ringo Starr in August 1962?', 'Pete Best', 'Stuart Sutcliffe', 'Jimmie Nicol', 'Tommy Moore'],
    [3, 'Which 1927 film is famous for bringing synchronized speech to feature films?', 'The Jazz Singer', 'Wings', 'Metropolis', 'Sunrise'],
    [3, 'Who composed the score for "The Lord of the Rings" film trilogy?', 'Howard Shore', 'Hans Zimmer', 'John Williams', 'James Horner'],
    [3, 'What is the name of the ship\'s computer in "2001: A Space Odyssey"?', 'HAL 9000', 'MU-TH-UR 6000', 'WOPR', 'GERTY'],
    [3, 'Who is credited with creating the video game "Tetris"?', 'Alexey Pajitnov', 'Shigeru Miyamoto', 'Toru Iwatani', 'Nolan Bushnell'],
    [3, 'Which Queen album includes "Bohemian Rhapsody"?', 'A Night at the Opera', 'A Day at the Races', 'Sheer Heart Attack', 'News of the World']
  ];

  var history = [
    [1, 'Who was the first president of the United States?', 'George Washington', 'Thomas Jefferson', 'John Adams', 'Benjamin Franklin'],
    [1, 'Which ancient civilization built the pyramids at Giza?', 'Egyptians', 'Romans', 'Maya', 'Persians'],
    [1, 'In which year did the Second World War end?', '1945', '1939', '1918', '1950'],
    [1, 'Which ship sank on its maiden voyage in April 1912?', 'Titanic', 'Lusitania', 'Britannic', 'Mary Celeste'],
    [1, 'Who was the first person to walk on the Moon?', 'Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'John Glenn'],
    [1, 'Which wall came down in November 1989?', 'The Berlin Wall', 'Hadrian\'s Wall', 'The Western Wall', 'The Great Wall of China'],
    [1, 'Which Roman city was buried by Mount Vesuvius in AD 79?', 'Pompeii', 'Carthage', 'Ravenna', 'Ostia'],
    [1, 'Which leader is known for the campaign of nonviolent resistance to British rule in India?', 'Mahatma Gandhi', 'Subhas Chandra Bose', 'Muhammad Ali Jinnah', 'Rabindranath Tagore'],
    [1, 'What disease was known as the Black Death?', 'Plague', 'Smallpox', 'Cholera', 'Typhus'],
    [1, 'Which country gave the Statue of Liberty to the United States?', 'France', 'Britain', 'Spain', 'Italy'],
    [1, 'Which explorer sailed west from Spain and reached the Caribbean in 1492?', 'Christopher Columbus', 'Vasco da Gama', 'Ferdinand Magellan', 'Hernán Cortés'],
    [1, 'Who painted the ceiling of the Sistine Chapel?', 'Michelangelo', 'Leonardo da Vinci', 'Raphael', 'Caravaggio'],
    [1, 'Which South African leader spent 27 years in prison before becoming president?', 'Nelson Mandela', 'Desmond Tutu', 'Steve Biko', 'Thabo Mbeki'],
    [2, 'In which year did the French Revolution begin?', '1789', '1776', '1815', '1848'],
    [2, 'At which battle was Napoleon finally defeated in 1815?', 'Waterloo', 'Austerlitz', 'Trafalgar', 'Leipzig'],
    [2, 'Who was the first emperor of Rome?', 'Augustus', 'Julius Caesar', 'Nero', 'Tiberius'],
    [2, 'Which English king had six wives?', 'Henry VIII', 'Henry V', 'Charles II', 'Edward IV'],
    [2, 'The assassination of which archduke helped trigger the First World War?', 'Franz Ferdinand', 'Maximilian', 'Rudolf', 'Karl Ludwig'],
    [2, 'Which document did King John of England seal in 1215?', 'Magna Carta', 'Bill of Rights', 'Domesday Book', 'Act of Union'],
    [2, 'Which empire was ruled by Genghis Khan?', 'Mongol Empire', 'Ottoman Empire', 'Mughal Empire', 'Safavid Empire'],
    [2, 'What was the name of the first artificial satellite, launched in 1957?', 'Sputnik 1', 'Explorer 1', 'Vostok 1', 'Telstar'],
    [2, 'Which civilization built Machu Picchu?', 'Inca', 'Aztec', 'Maya', 'Olmec'],
    [2, 'Which US president issued the Emancipation Proclamation?', 'Abraham Lincoln', 'Ulysses S. Grant', 'Andrew Johnson', 'James Buchanan'],
    [2, 'Which stone helped scholars decipher Egyptian hieroglyphs?', 'The Rosetta Stone', 'The Blarney Stone', 'The Stone of Scone', 'The Moabite Stone'],
    [2, 'In which year did the Soviet Union dissolve?', '1991', '1989', '1985', '1995'],
    [2, 'Who was the first woman to win a Nobel Prize?', 'Marie Curie', 'Jane Addams', 'Bertha von Suttner', 'Rosalind Franklin'],
    [2, 'Which war was fought between the Houses of Lancaster and York?', 'Wars of the Roses', 'Hundred Years\' War', 'English Civil War', 'Thirty Years\' War'],
    [2, 'In which year did Canadian Confederation take place?', '1867', '1812', '1776', '1901'],
    [3, 'Which 1648 settlement ended the Thirty Years\' War?', 'Peace of Westphalia', 'Treaty of Utrecht', 'Peace of Augsburg', 'Treaty of Tordesillas'],
    [3, 'Which Russian ruler was overthrown in the February Revolution of 1917?', 'Nicholas II', 'Alexander III', 'Alexander II', 'Paul I'],
    [3, 'In which year did Constantinople fall to the Ottomans?', '1453', '1204', '1492', '1571'],
    [3, 'Which Carthaginian general crossed the Alps with elephants in 218 BC?', 'Hannibal', 'Hasdrubal', 'Hamilcar', 'Scipio'],
    [3, 'Which country was the first to grant women the vote in national elections, in 1893?', 'New Zealand', 'Finland', 'Australia', 'Norway'],
    [3, 'Who became the world\'s first female prime minister in 1960?', 'Sirimavo Bandaranaike', 'Indira Gandhi', 'Golda Meir', 'Margaret Thatcher'],
    [3, 'What was the capital of the Aztec Empire?', 'Tenochtitlan', 'Teotihuacan', 'Chichén Itzá', 'Cusco'],
    [3, 'Which 1494 treaty divided newly claimed lands between Spain and Portugal?', 'Treaty of Tordesillas', 'Treaty of Paris', 'Treaty of Utrecht', 'Treaty of Verdun'],
    [3, 'Which Chinese dynasty was the last to rule before the republic was founded in 1912?', 'Qing', 'Ming', 'Song', 'Yuan'],
    [3, 'Who led the slave revolt against Rome that began in 73 BC?', 'Spartacus', 'Vercingetorix', 'Jugurtha', 'Arminius'],
    [3, 'Which battle of 480 BC is famed for the last stand of King Leonidas?', 'Thermopylae', 'Marathon', 'Salamis', 'Plataea'],
    [3, 'Which king of Mali made a famously gold-laden pilgrimage to Mecca in 1324?', 'Mansa Musa', 'Sundiata Keita', 'Askia Muhammad', 'Sonni Ali']
  ];

  var geo = [
    [1, 'What is the capital of France?', 'Paris', 'Lyon', 'Marseille', 'Nice'],
    [1, 'Which is the largest ocean on Earth?', 'Pacific', 'Atlantic', 'Indian', 'Arctic'],
    [1, 'On which continent is the Sahara Desert?', 'Africa', 'Asia', 'Australia', 'South America'],
    [1, 'Which country is shaped like a boot?', 'Italy', 'Greece', 'Portugal', 'Croatia'],
    [1, 'What is the largest country in the world by area?', 'Russia', 'Canada', 'China', 'United States'],
    [1, 'What is the tallest mountain above sea level?', 'Mount Everest', 'K2', 'Kilimanjaro', 'Denali'],
    [1, 'Which city is known for its canals, gondolas and St. Mark\'s Square?', 'Venice', 'Florence', 'Amsterdam', 'Bruges'],
    [1, 'Which country is home to Tokyo, Osaka and Kyoto?', 'Japan', 'South Korea', 'China', 'Thailand'],
    [1, 'What is the capital of Canada?', 'Ottawa', 'Toronto', 'Montreal', 'Vancouver'],
    [1, 'Which US state is made up entirely of islands?', 'Hawaii', 'Alaska', 'Florida', 'Rhode Island'],
    [1, 'In which country would you find the Great Barrier Reef?', 'Australia', 'New Zealand', 'Indonesia', 'Philippines'],
    [1, 'Which river flows through London?', 'Thames', 'Seine', 'Severn', 'Danube'],
    [1, 'Which continent has the South Pole on it?', 'Antarctica', 'South America', 'Australia', 'Africa'],
    [2, 'What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
    [2, 'What is the smallest country in the world by area?', 'Vatican City', 'Monaco', 'San Marino', 'Liechtenstein'],
    [2, 'Which two continents does Istanbul straddle?', 'Europe and Asia', 'Europe and Africa', 'Asia and Africa', 'North and South America'],
    [2, 'What is the longest mountain range on land?', 'Andes', 'Himalayas', 'Rockies', 'Alps'],
    [2, 'Which country is home to Machu Picchu?', 'Peru', 'Bolivia', 'Ecuador', 'Chile'],
    [2, 'What is the capital of Brazil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'],
    [2, 'Which African country was formerly known as Abyssinia?', 'Ethiopia', 'Sudan', 'Ghana', 'Kenya'],
    [2, 'Which sea lies between Italy and the Balkans?', 'Adriatic Sea', 'Aegean Sea', 'Tyrrhenian Sea', 'Black Sea'],
    [2, 'What is the capital of Turkey?', 'Ankara', 'Istanbul', 'Izmir', 'Antalya'],
    [2, 'Mount Kilimanjaro is in which country?', 'Tanzania', 'Kenya', 'Uganda', 'Rwanda'],
    [2, 'What is the capital of New Zealand?', 'Wellington', 'Auckland', 'Christchurch', 'Hamilton'],
    [2, 'Which country has the most natural lakes?', 'Canada', 'Finland', 'United States', 'Sweden'],
    [2, 'Which European capital on the Danube was created in 1873 by merging three separate towns?', 'Budapest', 'Vienna', 'Bratislava', 'Belgrade'],
    [2, 'What is the largest island in the world that is not a continent?', 'Greenland', 'New Guinea', 'Borneo', 'Madagascar'],
    [2, 'Which strait separates Spain from Morocco?', 'Strait of Gibraltar', 'Bosphorus', 'Strait of Messina', 'Strait of Hormuz'],
    [3, 'What is the capital of Kazakhstan?', 'Astana', 'Almaty', 'Tashkent', 'Bishkek'],
    [3, 'Which of these countries is doubly landlocked?', 'Uzbekistan', 'Mongolia', 'Switzerland', 'Paraguay'],
    [3, 'What is the deepest lake in the world?', 'Lake Baikal', 'Lake Tanganyika', 'Lake Superior', 'Caspian Sea'],
    [3, 'What is the capital of Burkina Faso?', 'Ouagadougou', 'Bamako', 'Niamey', 'Accra'],
    [3, 'Which country completely surrounds Lesotho?', 'South Africa', 'Namibia', 'Botswana', 'Mozambique'],
    [3, 'What is the northernmost capital city of a sovereign state?', 'Reykjavik', 'Helsinki', 'Oslo', 'Tallinn'],
    [3, 'What is the capital of Bhutan?', 'Thimphu', 'Kathmandu', 'Paro', 'Dhaka'],
    [3, 'Which is the only country with a non-rectangular national flag?', 'Nepal', 'Switzerland', 'Bhutan', 'Qatar'],
    [3, 'Which desert is generally considered the driest non-polar desert on Earth?', 'Atacama', 'Namib', 'Gobi', 'Mojave'],
    [3, 'What is the only South American country whose official language is Dutch?', 'Suriname', 'Guyana', 'Paraguay', 'Uruguay'],
    [3, 'Which country has the most time zones, counting its overseas territories?', 'France', 'Russia', 'United States', 'United Kingdom'],
    [3, 'Which river carries the most water in the world?', 'Amazon', 'Congo', 'Nile', 'Yangtze']
  ];

  // Spread the correct answer evenly over the four positions.
  function build(rows) {
    return rows.map(function (row, i) {
      var answer = (i * 3 + row[0]) % 4;
      var choices = row.slice(3);
      choices.splice(answer, 0, row[2]);
      return { q: row[1], choices: choices, answer: answer, difficulty: row[0] };
    });
  }

  window.TriviaQuestions = {
    themes: [
      { id: 'pop', name: 'Pop Culture', emoji: '🎬' },
      { id: 'history', name: 'History', emoji: '🏛️' },
      { id: 'geo', name: 'Geography', emoji: '🌍' }
    ],
    bank: { pop: build(pop), history: build(history), geo: build(geo) }
  };
})();
