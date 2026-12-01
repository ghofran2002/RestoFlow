require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./src/models/Product');

// Mapping simplifié : mot-clé → image
const imageRules = [
  { keyword: "brik", image: "brik-oeuf.jpg" },
  { keyword: "chorba", image: "chorba-frik.jpg" },
  { keyword: "méchouia", image: "salade-mechouia.jpg" },
  { keyword: "mechouia", image: "salade-mechouia.jpg" },
  { keyword: "salade tunisienne", image: "salade-tunisienne.jpg" },
  { keyword: "slata", image: "salade-tunisienne.jpg" },
  { keyword: "margherita", image: "margherita.jpg" },
  { keyword: "quatre fromage", image: "quatre-fromages.jpg" },
  { keyword: "pepperoni", image: "pepperoni.jpg" },
  { keyword: "végétarienne", image: "vegetarienne.jpg" },
  { keyword: "vegetarienne", image: "vegetarienne.jpg" },
  { keyword: "tunisienne", image: "tunisienne-pizza.jpg" },
  { keyword: "fruits de mer", image: "fruits-mer.jpg" },
  { keyword: "bolognese", image: "spaghetti-bolognese.jpg" },
  { keyword: "carbonara", image: "spaghetti-bolognese.jpg" },
  { keyword: "arrabiata", image: "penne-arrabiata.jpg" },
  { keyword: "lasagne", image: "lasagnes.jpg" },
  { keyword: "rigatoni", image: "rigatoni.jpg" },
  { keyword: "tagliatelle", image: "tagliatelles-saumon.jpg" },
  { keyword: "risotto", image: "rigatoni.jpg" },
  { keyword: "couscous", image: "couscous.jpg" },
  { keyword: "ojja", image: "ojja.jpg" },
  { keyword: "tajine", image: "tajine.jpg" },
  { keyword: "marqua", image: "marqua.jpg" },
  { keyword: "kamounia", image: "marqua.jpg" },
  { keyword: "mloukhia", image: "marqua.jpg" },
  { keyword: "brochette", image: "brochettes.jpg" },
  { keyword: "merguez", image: "merguez.jpg" },
  { keyword: "escalope", image: "escalope.jpg" },
  { keyword: "mixte grillade", image: "mixte-grillades.jpg" },
  { keyword: "kebab", image: "brochettes.jpg" },
  { keyword: "coca", image: "coca-cola.jpg" },
  { keyword: "cola", image: "coca-cola.jpg" },
  { keyword: "fanta", image: "fanta.jpg" },
  { keyword: "sprite", image: "sprite.jpg" },
  { keyword: "orange", image: "jus-orange.jpg" },
  { keyword: "citron", image: "jus-citron.jpg" },
  { keyword: "espresso", image: "cafe.jpg" },
  { keyword: "expresso", image: "cafe.jpg" },
  { keyword: "café", image: "cafe.jpg" },
  { keyword: "cafe", image: "cafe.jpg" },
  { keyword: "menthe", image: "the-menthe.jpg" },
  { keyword: "thé", image: "the-menthe.jpg" },
  { keyword: "eau", image: "eau-minerale.jpg" },
  { keyword: "limonade", image: "jus-citron.jpg" },
  { keyword: "ramune", image: "fanta.jpg" },
  { keyword: "pellegrino", image: "eau-minerale.jpg" },
  { keyword: "beer", image: "coca-cola.jpg" },
  { keyword: "saké", image: "coca-cola.jpg" },
  { keyword: "sake", image: "coca-cola.jpg" },
  { keyword: "vin rouge", image: "/uploads/TABLE DE CANA-131.jpg" },
  { keyword: "bordeaux", image: "/uploads/TABLE DE CANA-131.jpg" },
  { keyword: "vin blanc", image: "eau-minerale.jpg" },
  { keyword: "bouza", image: "bouza.jpg" },
  { keyword: "makroud", image: "makroud.jpg" },
  { keyword: "baklava", image: "baklava.jpg" },
  { keyword: "zlabia", image: "zlabia.jpg" },
  { keyword: "glace", image: "glace.jpg" },
  { keyword: "tiramisu", image: "creme-brulee.jpg" },
  { keyword: "panna cotta", image: "creme-brulee.jpg" },
  { keyword: "cannoli", image: "baklava.jpg" },
  { keyword: "crème brûlée", image: "creme-brulee.jpg" },
  { keyword: "creme brulee", image: "creme-brulee.jpg" },
  { keyword: "tarte tatin", image: "tarte-tatin.jpg" },
  { keyword: "mousse", image: "creme-brulee.jpg" },
  { keyword: "profiterole", image: "tarte-tatin.jpg" },
  { keyword: "mochi", image: "glace.jpg" },
  { keyword: "dorayaki", image: "makroud.jpg" },
  { keyword: "milkshake", image: "glace.jpg" },
  { keyword: "brownie", image: "creme-brulee.jpg" },
  { keyword: "cheesecake", image: "creme-brulee.jpg" },
  { keyword: "cheeseburger", image: "cheeseburger.jpg" },
  { keyword: "bacon", image: "double-bacon.jpg" },
  { keyword: "chicken burger", image: "chicken-burger.jpg" },
  { keyword: "veggie", image: "veggie-burger.jpg" },
  { keyword: "bbq burger", image: "cheeseburger.jpg" },
  { keyword: "frite", image: "frites.jpg" },
  { keyword: "onion rings", image: "frites.jpg" },
  { keyword: "nuggets", image: "chicken-burger.jpg" },
  { keyword: "coleslaw", image: "salade-tunisienne.jpg" },
  { keyword: "hot dog", image: "cheeseburger.jpg" },
  { keyword: "chili dog", image: "cheeseburger.jpg" },
  { keyword: "burger", image: "cheeseburger.jpg" },
  { keyword: "california", image: "california-roll.jpg" },
  { keyword: "nigiri", image: "nigiri-saumon.jpg" },
  { keyword: "dragon", image: "dragon-roll.jpg" },
  { keyword: "rainbow", image: "dragon-roll.jpg" },
  { keyword: "maki", image: "maki-saumon.jpg" },
  { keyword: "ramen", image: "ramen.jpg" },
  { keyword: "yakitori", image: "brochettes.jpg" },
  { keyword: "tempura", image: "tempura.jpg" },
  { keyword: "gyoza", image: "gyoza.jpg" },
  { keyword: "sushi", image: "california-roll.jpg" },
  { keyword: "bourguignon", image: "boeuf-bourguignon.jpg" },
  { keyword: "magret", image: "magret-canard.jpg" },
  { keyword: "soupe", image: "chorba-frik.jpg" },
  { keyword: "escargot", image: "marqua.jpg" },
  { keyword: "tartare", image: "tagliatelles-saumon.jpg" },
  { keyword: "foie gras", image: "magret-canard.jpg" },
  { keyword: "coq au vin", image: "boeuf-bourguignon.jpg" },
  { keyword: "ratatouille", image: "salade-mechouia.jpg" },
  { keyword: "sole", image: "tagliatelles-saumon.jpg" },
  { keyword: "bruschetta", image: "margherita.jpg" },
  { keyword: "carpaccio", image: "magret-canard.jpg" },
  { keyword: "arancini", image: "rigatoni.jpg" },
  { keyword: "burrata", image: "margherita.jpg" },
  { keyword: "stagioni", image: "quatre-fromages.jpg" },
  { keyword: "tartufo", image: "margherita.jpg" },
];

const update = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté à MongoDB\n');

    const products = await Product.find({});
    console.log(`📦 ${products.length} produits à traiter\n`);

    let updated = 0;
    let notFound = [];

    for (const product of products) {
      const productName = product.name || '';
      const lowerName = productName.toLowerCase();

      const matchedRule = imageRules.find((rule) =>
        lowerName.includes(rule.keyword.toLowerCase())
      );

      if (matchedRule) {
        const imageUrl = matchedRule.image.startsWith('/uploads/')
          ? matchedRule.image
          : `/uploads/${matchedRule.image}`;

        await Product.updateOne(
          { _id: product._id },
          { $set: { image: imageUrl } }
        );
        console.log(`✅ "${productName}" → ${imageUrl}`);
        updated++;
      } else {
        notFound.push(productName);
      }
    }

    console.log('\n═══════════════════════════════════════');
    console.log(`✅ ${updated} produits mis à jour`);
    console.log(`⏭️  ${notFound.length} sans image`);
    console.log('═══════════════════════════════════════\n');

    if (notFound.length > 0) {
      console.log('⚠️  Produits sans image :');
      notFound.forEach((n) => console.log(`   - "${n}"`));
    }

    const total = await Product.countDocuments();
    const withImage = await Product.countDocuments({ image: { $ne: null } });
    const withoutImage = total - withImage;

    console.log('\n📊 RÉSUMÉ :');
    console.log(`   Total : ${total}`);
    console.log(`   Avec image : ${withImage}`);
    console.log(`   Sans image : ${withoutImage}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
};

update();