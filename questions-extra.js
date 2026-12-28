/* ROAST ROYALE extra categories. Adds ten categories to window.TriviaQuestions. */
(function () {
  'use strict';
  // Each row: [difficulty, question, correct answer, wrong, wrong, wrong].
  // Difficulty 1-2 = regular rounds, 3 = final-round hard.
  var categories = [
    { id: 'science', name: 'Science', emoji: '🔬', rows: [
      [1, 'What is the chemical symbol for water?', 'H2O', 'CO2', 'O2', 'NaCl'],
      [1, 'Which planet is known as the Red Planet?', 'Mars', 'Venus', 'Jupiter', 'Mercury'],
      [1, 'What gas do plants take in from the air for photosynthesis?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'],
      [1, 'How many bones are in the adult human body?', '206', '106', '306', '256'],
      [1, 'What is the hardest natural substance on Earth?', 'Diamond', 'Gold', 'Iron', 'Quartz'],
      [1, 'What force pulls objects toward the Earth?', 'Gravity', 'Magnetism', 'Friction', 'Electricity'],
      [2, 'What is the chemical symbol for gold?', 'Au', 'Ag', 'Go', 'Gd'],
      [2, 'Which part of the cell contains the genetic material?', 'Nucleus', 'Ribosome', 'Cell wall', 'Vacuole'],
      [2, 'At what temperature does water boil at sea level, in Celsius?', '100', '90', '120', '212'],
      [2, 'What is the largest organ of the human body?', 'Skin', 'Liver', 'Brain', 'Lungs'],
      [3, 'What is the most abundant gas in Earth\'s atmosphere?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'Argon'],
      [3, 'Which particle in an atom has a negative charge?', 'Electron', 'Proton', 'Neutron', 'Photon'],
      [3, 'What is the pH of pure water?', '7', '1', '5', '14']
    ] },
    { id: 'sports', name: 'Sports', emoji: '⚽', rows: [
      [1, 'How many players from one soccer team are on the field at the start of a match?', '11', '9', '10', '12'],
      [1, 'In which sport would you perform a slam dunk?', 'Basketball', 'Tennis', 'Volleyball', 'Hockey'],
      [1, 'How many rings are on the Olympic flag?', '5', '4', '6', '7'],
      [1, 'What sport is played at Wimbledon?', 'Tennis', 'Golf', 'Cricket', 'Rugby'],
      [1, 'How many points is a touchdown worth in football, before the extra point?', '6', '3', '7', '5'],
      [1, 'In baseball, how many strikes make an out?', '3', '2', '4', '5'],
      [2, 'How often are the Summer Olympic Games normally held?', 'Every 4 years', 'Every 2 years', 'Every 3 years', 'Every 5 years'],
      [2, 'Which country won the FIFA World Cup in 2022?', 'Argentina', 'France', 'Brazil', 'Croatia'],
      [2, 'What is the maximum break in snooker?', '147', '155', '140', '100'],
      [2, 'In golf, what is the term for one stroke under par on a hole?', 'Birdie', 'Eagle', 'Bogey', 'Albatross'],
      [3, 'How long is a marathon, to the nearest tenth of a kilometre?', '42.2 km', '40.0 km', '45.5 km', '38.6 km'],
      [3, 'Which country has won the most FIFA World Cup titles?', 'Brazil', 'Germany', 'Italy', 'Argentina'],
      [3, 'In which city were the first modern Olympic Games held in 1896?', 'Athens', 'Paris', 'London', 'Rome']
    ] },
    { id: 'movies', name: 'Movies', emoji: '🎥', rows: [
      [1, 'What is the name of the ogre in the movie "Shrek"?', 'Shrek', 'Fiona', 'Donkey', 'Farquaad'],
      [1, 'Which movie features a young lion named Simba?', 'The Lion King', 'Tarzan', 'Madagascar', 'Kung Fu Panda'],
      [1, 'Who is the toy space ranger in "Toy Story"?', 'Buzz Lightyear', 'Woody', 'Rex', 'Hamm'],
      [1, 'In "Finding Nemo", what kind of fish is Nemo?', 'Clownfish', 'Goldfish', 'Swordfish', 'Pufferfish'],
      [1, 'Which superhero is also known as Peter Parker?', 'Spider-Man', 'Batman', 'Iron Man', 'Superman'],
      [1, 'What is the name of the snowman in "Frozen"?', 'Olaf', 'Sven', 'Kristoff', 'Hans'],
      [2, 'Who directed the 1993 movie "Jurassic Park"?', 'Steven Spielberg', 'James Cameron', 'George Lucas', 'Ridley Scott'],
      [2, 'Which movie is about a ship that sinks after hitting an iceberg in 1912?', 'Titanic', 'The Poseidon Adventure', 'Jaws', 'Cast Away'],
      [2, 'In "The Wizard of Oz", what colour are Dorothy\'s slippers in the movie?', 'Ruby red', 'Silver', 'Gold', 'Blue'],
      [2, 'Which movie series features the character Jack Sparrow?', 'Pirates of the Caribbean', 'Indiana Jones', 'National Treasure', 'The Mummy'],
      [3, 'Which movie won the first Academy Award for Best Animated Feature, in 2002?', 'Shrek', 'Monsters, Inc.', 'Jimmy Neutron: Boy Genius', 'Toy Story 2'],
      [3, 'Who played Forrest Gump in the 1994 movie?', 'Tom Hanks', 'Robin Williams', 'Bill Murray', 'Kevin Costner'],
      [3, 'Which 1975 movie, directed by Steven Spielberg, is about a giant shark?', 'Jaws', 'Orca', 'Deep Blue Sea', 'The Abyss']
    ] },
    { id: 'music', name: 'Music', emoji: '🎵', rows: [
      [1, 'How many strings does a standard violin have?', '4', '5', '6', '3'],
      [1, 'Which band sang "Hey Jude"?', 'The Beatles', 'The Rolling Stones', 'Queen', 'ABBA'],
      [1, 'What instrument has 88 keys?', 'Piano', 'Guitar', 'Harp', 'Accordion'],
      [1, 'Which singer is known as the "King of Pop"?', 'Michael Jackson', 'Elvis Presley', 'Prince', 'Justin Timberlake'],
      [1, 'Which instrument do you play by blowing into it and pressing keys, and is often made of brass?', 'Trumpet', 'Violin', 'Drum', 'Banjo'],
      [1, 'How many musicians are in a quartet?', '4', '3', '5', '2'],
      [2, 'Which Swedish group sang "Dancing Queen"?', 'ABBA', 'Roxette', 'Ace of Base', 'A-ha'],
      [2, 'Who composed the "Moonlight Sonata"?', 'Beethoven', 'Mozart', 'Bach', 'Chopin'],
      [2, 'Which singer released the album "25" in 2015?', 'Adele', 'Taylor Swift', 'Beyoncé', 'Rihanna'],
      [2, 'What is the highest female singing voice called?', 'Soprano', 'Alto', 'Tenor', 'Bass'],
      [3, 'Which composer wrote "The Four Seasons"?', 'Vivaldi', 'Handel', 'Haydn', 'Brahms'],
      [3, 'Which band released the album "The Dark Side of the Moon" in 1973?', 'Pink Floyd', 'Led Zeppelin', 'The Who', 'Genesis'],
      [3, 'How many lines are in a musical staff?', '5', '4', '6', '7']
    ] },
    { id: 'animals', name: 'Animals', emoji: '🐾', rows: [
      [1, 'What is the largest animal on Earth?', 'Blue whale', 'African elephant', 'Giraffe', 'Whale shark'],
      [1, 'Which animal is known as the "King of the Jungle"?', 'Lion', 'Tiger', 'Elephant', 'Gorilla'],
      [1, 'How many legs does a spider have?', '8', '6', '10', '4'],
      [1, 'What is a baby dog called?', 'Puppy', 'Kitten', 'Calf', 'Cub'],
      [1, 'Which bird cannot fly and lives in Antarctica?', 'Penguin', 'Ostrich', 'Eagle', 'Pelican'],
      [1, 'What is the tallest animal in the world?', 'Giraffe', 'Elephant', 'Moose', 'Camel'],
      [2, 'Which mammal can truly fly?', 'Bat', 'Flying squirrel', 'Sugar glider', 'Colugo'],
      [2, 'What is a group of lions called?', 'Pride', 'Pack', 'Herd', 'Flock'],
      [2, 'Which animal is the fastest on land?', 'Cheetah', 'Lion', 'Horse', 'Pronghorn'],
      [2, 'What do giant pandas mostly eat?', 'Bamboo', 'Fish', 'Insects', 'Grass'],
      [3, 'Which animal has the longest gestation period?', 'African elephant', 'Giraffe', 'Blue whale', 'Rhinoceros'],
      [3, 'What is the largest species of bear?', 'Polar bear', 'Grizzly bear', 'Panda', 'Sun bear'],
      [3, 'How many hearts does an octopus have?', '3', '1', '2', '4']
    ] },
    { id: 'food', name: 'Food', emoji: '🍕', rows: [
      [1, 'Which fruit is known for keeping the doctor away?', 'Apple', 'Banana', 'Orange', 'Pear'],
      [1, 'What is the main ingredient in guacamole?', 'Avocado', 'Tomato', 'Pea', 'Cucumber'],
      [1, 'Which country is famous for pizza and pasta?', 'Italy', 'France', 'Spain', 'Greece'],
      [1, 'What vegetable makes you cry when you cut it?', 'Onion', 'Carrot', 'Potato', 'Celery'],
      [1, 'What is sushi traditionally wrapped in?', 'Seaweed', 'Lettuce', 'Rice paper', 'Cabbage'],
      [1, 'Which food is made by bees?', 'Honey', 'Maple syrup', 'Jam', 'Butter'],
      [2, 'What type of pastry is used to make profiteroles?', 'Choux pastry', 'Puff pastry', 'Shortcrust pastry', 'Filo pastry'],
      [2, 'Which spice is the main ingredient in traditional mustard?', 'Mustard seed', 'Cumin', 'Paprika', 'Cinnamon'],
      [2, 'Tofu is made from which bean?', 'Soybean', 'Kidney bean', 'Chickpea', 'Lentil'],
      [2, 'Which cheese is traditionally used on pizza?', 'Mozzarella', 'Cheddar', 'Brie', 'Blue cheese'],
      [3, 'Which nut is used to make marzipan?', 'Almond', 'Walnut', 'Hazelnut', 'Cashew'],
      [3, 'What is the most expensive spice in the world by weight?', 'Saffron', 'Vanilla', 'Cardamom', 'Cinnamon'],
      [3, 'From which country does the dish paella come?', 'Spain', 'Portugal', 'Mexico', 'Italy']
    ] },
    { id: 'space', name: 'Space', emoji: '🚀', rows: [
      [1, 'What is the closest star to Earth?', 'The Sun', 'Polaris', 'Sirius', 'Alpha Centauri'],
      [1, 'Which planet is famous for its rings?', 'Saturn', 'Mars', 'Mercury', 'Venus'],
      [1, 'What is the name of Earth\'s natural satellite?', 'The Moon', 'Titan', 'Europa', 'Phobos'],
      [1, 'Which planet is the largest in our solar system?', 'Jupiter', 'Saturn', 'Neptune', 'Uranus'],
      [1, 'What do we call a person who travels into space?', 'Astronaut', 'Pilot', 'Sailor', 'Diver'],
      [1, 'Which planet is closest to the Sun?', 'Mercury', 'Venus', 'Earth', 'Mars'],
      [2, 'What galaxy is Earth in?', 'The Milky Way', 'Andromeda', 'Triangulum', 'Sombrero'],
      [2, 'Who was the first person in space?', 'Yuri Gagarin', 'Neil Armstrong', 'Buzz Aldrin', 'John Glenn'],
      [2, 'How many planets are in our solar system?', '8', '9', '7', '10'],
      [2, 'What is the name of the telescope launched into space in 1990?', 'Hubble', 'James Webb', 'Kepler', 'Spitzer'],
      [3, 'Which planet rotates on its side, with an axial tilt of about 98 degrees?', 'Uranus', 'Neptune', 'Saturn', 'Venus'],
      [3, 'What is the largest moon in the solar system?', 'Ganymede', 'Titan', 'The Moon', 'Io'],
      [3, 'Approximately how long does sunlight take to reach Earth?', '8 minutes', '8 seconds', '1 hour', '1 day']
    ] },
    { id: 'games', name: 'Video Games', emoji: '🎮', rows: [
      [1, 'Which plumber is Nintendo\'s most famous character?', 'Mario', 'Sonic', 'Link', 'Kirby'],
      [1, 'What is the name of Mario\'s brother?', 'Luigi', 'Wario', 'Toad', 'Yoshi'],
      [1, 'In which game do players place blocks to build and explore worlds?', 'Minecraft', 'Fortnite', 'Roblox', 'Tetris'],
      [1, 'Which yellow character chomps dots while being chased by ghosts?', 'Pac-Man', 'Pikachu', 'Kirby', 'Sonic'],
      [1, 'Which blue hedgehog is Sega\'s mascot?', 'Sonic', 'Mario', 'Mega Man', 'Crash Bandicoot'],
      [1, 'What company makes the PlayStation?', 'Sony', 'Microsoft', 'Nintendo', 'Sega'],
      [2, 'What is the name of the princess Mario often rescues?', 'Peach', 'Zelda', 'Daisy', 'Rosalina'],
      [2, 'Which Pokémon is a yellow electric mouse?', 'Pikachu', 'Eevee', 'Charmander', 'Jigglypuff'],
      [2, 'In "The Legend of Zelda", what is the name of the hero?', 'Link', 'Zelda', 'Ganon', 'Epona'],
      [2, 'Which puzzle game features falling blocks of four squares?', 'Tetris', 'Candy Crush', 'Bejeweled', 'Puyo Puyo'],
      [3, 'In what year was the original "Super Mario Bros." released in Japan?', '1985', '1983', '1988', '1990'],
      [3, 'Which company created the "Halo" series?', 'Bungie', 'Epic Games', 'Valve', 'Blizzard'],
      [3, 'What is the best-selling video game of all time?', 'Minecraft', 'Tetris', 'Grand Theft Auto V', 'Wii Sports']
    ] },
    { id: 'cartoons', name: 'Cartoons', emoji: '📺', rows: [
      [1, 'What kind of animal is SpongeBob?', 'Sponge', 'Starfish', 'Squid', 'Crab'],
      [1, 'What is the name of SpongeBob\'s pet snail?', 'Gary', 'Larry', 'Barry', 'Patrick'],
      [1, 'Which cartoon cat is always chasing Jerry the mouse?', 'Tom', 'Garfield', 'Sylvester', 'Felix'],
      [1, 'What is Scooby-Doo?', 'A dog', 'A cat', 'A bear', 'A horse'],
      [1, 'Which cartoon family lives in Springfield?', 'The Simpsons', 'The Griffins', 'The Flintstones', 'The Jetsons'],
      [1, 'What colour is the Pink Panther?', 'Pink', 'Purple', 'Red', 'Orange'],
      [2, 'What is the name of the town where "South Park" takes place?', 'South Park', 'Springfield', 'Quahog', 'Dimmsdale'],
      [2, 'Which cartoon features two stepbrothers, one of whom is a secret agent fighting Dr. Doofenshmirtz?', 'Phineas and Ferb', 'Gravity Falls', 'Adventure Time', 'Steven Universe'],
      [2, 'What is Fred Flintstone\'s best friend\'s name?', 'Barney Rubble', 'Barney Bear', 'Wilma', 'Bam-Bam'],
      [2, 'Which cartoon rabbit says "What\'s up, Doc?"', 'Bugs Bunny', 'Roger Rabbit', 'Thumper', 'Oswald'],
      [3, 'In which year did "The Simpsons" first air as a regular series?', '1989', '1987', '1991', '1993'],
      [3, 'Who created Mickey Mouse together with Ub Iwerks?', 'Walt Disney', 'Chuck Jones', 'Tex Avery', 'Hanna-Barbera'],
      [3, 'What is the name of the city where "The Powerpuff Girls" live?', 'Townsville', 'Citiesville', 'Metroville', 'Jump City']
    ] },
    { id: 'canada', name: 'Canada', emoji: '🍁', rows: [
      [1, 'What leaf is on the Canadian flag?', 'Maple leaf', 'Oak leaf', 'Palm leaf', 'Fern leaf'],
      [1, 'What is the capital of Canada?', 'Ottawa', 'Toronto', 'Montreal', 'Vancouver'],
      [1, 'Which animal is a national symbol of Canada and builds dams?', 'Beaver', 'Moose', 'Loon', 'Goose'],
      [1, 'What is the largest province in Canada by area?', 'Quebec', 'Ontario', 'British Columbia', 'Alberta'],
      [1, 'Which sport is Canada\'s official winter sport?', 'Ice hockey', 'Curling', 'Lacrosse', 'Skiing'],
      [1, 'What is the name of the Canadian police force known for red uniforms?', 'Royal Canadian Mounted Police', 'Scotland Yard', 'FBI', 'Canada Border Guard'],
      [2, 'Which ocean is NOT on Canada\'s coast?', 'Indian Ocean', 'Atlantic Ocean', 'Pacific Ocean', 'Arctic Ocean'],
      [2, 'What is the capital of Ontario?', 'Toronto', 'Ottawa', 'Hamilton', 'London'],
      [2, 'Which Canadian city hosted the 2010 Winter Olympics?', 'Vancouver', 'Calgary', 'Montreal', 'Toronto'],
      [2, 'How many provinces does Canada have?', '10', '12', '9', '13'],
      [3, 'In which year did Canada become a country through Confederation?', '1867', '1812', '1776', '1905'],
      [3, 'Which territory was created in 1999?', 'Nunavut', 'Yukon', 'Northwest Territories', 'Labrador'],
      [3, 'What is the longest river entirely within Canada?', 'Mackenzie River', 'St. Lawrence River', 'Yukon River', 'Fraser River']
    ] }
  ];

  function build(rows) {
    return rows.map(function (row) {
      var answer = Math.floor(Math.random() * 4);
      var choices = row.slice(3);
      choices.splice(answer, 0, row[2]);
      return { q: row[1], choices: choices, answer: answer, difficulty: row[0] };
    });
  }

  var T = window.TriviaQuestions;
  if (!T) return;
  categories.forEach(function (c) {
    if (T.themes.some(function (t) { return t.id === c.id; })) return;
    T.themes.push({ id: c.id, name: c.name, emoji: c.emoji });
    T.bank[c.id] = build(c.rows);
  });
})();
