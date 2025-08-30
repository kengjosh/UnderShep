import { db } from "../server/db";
import { users, communities, memberships, disciplineTemplates, userDisciplineTargets, dailyLogs, institutions } from "../shared/schema";
import { eq } from "drizzle-orm";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

const realMembers = [
  { name: "Ife Williams", email: "ife.williams@example.com", isAdmin: true },
  { name: "Abraham Sholola", email: "abraham.sholola@example.com", isAdmin: true },
  { name: "Olumayowa Sholola", email: "olumayowa.sholola@example.com", isAdmin: false },
  { name: "Idorenyin Godfrey", email: "idorenyin.godfrey@example.com", isAdmin: false },
  { name: "Rose Belle Benjamin", email: "rose.benjamin@example.com", isAdmin: false },
  { name: "Jean Claude Abeck", email: "jean.abeck@example.com", isAdmin: false },
  { name: "Clara Okechukwu", email: "clara.okechukwu@example.com", isAdmin: false },
  { name: "Vimbayi Munangagwa", email: "vimbayi.munangagwa@example.com", isAdmin: false },
  { name: "Adedotun Adeyemi", email: "adedotun.adeyemi@example.com", isAdmin: false },
  { name: "Vivian Okobiah", email: "vivian.okobiah@example.com", isAdmin: false },
  { name: "Funmilola Adesote", email: "funmilola.adesote@example.com", isAdmin: false },
  { name: "Rhoda Segbaya", email: "rhoda.segbaya@example.com", isAdmin: false },
  { name: "Richmond Adufu", email: "richmond.adufu@example.com", isAdmin: false },
  { name: "Agnes Aryee", email: "agnes.aryee@example.com", isAdmin: false },
  { name: "Emily Zeh Behl", email: "emily.behl@example.com", isAdmin: false },
  { name: "Flora Agbaje", email: "flora.agbaje@example.com", isAdmin: false },
  { name: "Julie Bob", email: "julie.bob@example.com", isAdmin: false },
  { name: "Precious Ayomide", email: "precious.ayomide@example.com", isAdmin: false },
  { name: "Uyi Okomhanru", email: "uyi.okomhanru@example.com", isAdmin: false },
  { name: "Margret Abu", email: "margret.abu@example.com", isAdmin: false },
  { name: "Tolulope Jose", email: "tolulope.jose@example.com", isAdmin: false },
  { name: "Lola Elue", email: "lola.elue@example.com", isAdmin: false },
  { name: "Cynthia Ogiugo", email: "cynthia.ogiugo@example.com", isAdmin: false },
  { name: "Melisa Odigie", email: "melisa.odigie@example.com", isAdmin: false },
  { name: "Marsha Pierre", email: "marsha.pierre@example.com", isAdmin: false },
  { name: "Janet Olugbodi", email: "janet.olugbodi@example.com", isAdmin: false },
  { name: "Niyi Akinpelu", email: "niyi.akinpelu@example.com", isAdmin: false },
  { name: "Jean Anipah", email: "jean.anipah@example.com", isAdmin: false },
  { name: "Quinta Mungyeh", email: "quinta.mungyeh@example.com", isAdmin: false },
  { name: "Oyindamola Oyinlola", email: "oyindamola.oyinlola@example.com", isAdmin: false },
  { name: "Oluwafunke Odoma", email: "oluwafunke.odoma@example.com", isAdmin: false },
  { name: "Progress NNabuchi", email: "progress.nnabuchi@example.com", isAdmin: false },
  { name: "David Asamoah", email: "david.asamoah@example.com", isAdmin: false },
  { name: "Ny'Riyah Lugano", email: "nyriyah.lugano@example.com", isAdmin: false },
  { name: "Henrietta Ewudzi-Acquah", email: "henrietta.ewudzi@example.com", isAdmin: false },
  { name: "Christopher Jideofor", email: "christopher.jideofor@example.com", isAdmin: false },
  { name: "Emmanuella Omari-Anim", email: "emmanuella.omari@example.com", isAdmin: false },
  { name: "Uju Okonkwo", email: "uju.okonkwo@example.com", isAdmin: false },
  { name: "Ciku Carolyne", email: "ciku.carolyne@example.com", isAdmin: false },
  { name: "Olaitan Olaide", email: "olaitan.olaide@example.com", isAdmin: false },
  { name: "Elizabeth Aniakwa", email: "elizabeth.aniakwa@example.com", isAdmin: false },
  { name: "Davi-Lue Achu", email: "davi.achu@example.com", isAdmin: false },
  { name: "Esther Oppong", email: "esther.oppong@example.com", isAdmin: false },
  { name: "Ayobami Williams", email: "ayobami.williams@example.com", isAdmin: false },
  { name: "Ndifreke Enyeama", email: "ndifreke.enyeama@example.com", isAdmin: false },
  { name: "Baaba Bailey", email: "baaba.bailey@example.com", isAdmin: false },
  { name: "Monique Faye", email: "monique.faye@example.com", isAdmin: false },
  { name: "Richard Acheamfour", email: "richard.acheamfour@example.com", isAdmin: false },
  { name: "Segun Gabriel", email: "segun.gabriel@example.com", isAdmin: false },
  { name: "Ruth Adusi Poku", email: "ruth.poku@example.com", isAdmin: false },
  { name: "Ada Daniel", email: "ada.daniel@example.com", isAdmin: false },
  { name: "Violet Momoh", email: "violet.momoh@example.com", isAdmin: false },
  { name: "Bridget Odetuyi", email: "bridget.odetuyi@example.com", isAdmin: false },
  { name: "David Samuel", email: "david.samuel@example.com", isAdmin: false },
  { name: "Goodness Ebi", email: "goodness.ebi@example.com", isAdmin: false },
  { name: "Adrien Feudjio", email: "adrien.feudjio@example.com", isAdmin: false },
  { name: "Mireille Fogang", email: "mireille.fogang@example.com", isAdmin: false },
  { name: "Blessing Esse Williams", email: "blessing.williams@example.com", isAdmin: false },
  { name: "Anastasia Patcha", email: "anastasia.patcha@example.com", isAdmin: false },
  { name: "Joseph Uzoma", email: "joseph.uzoma@example.com", isAdmin: false },
  { name: "Nana Ama", email: "nana.ama@example.com", isAdmin: false },
  { name: "Olufunmilayo Amosu", email: "olufunmilayo.amosu@example.com", isAdmin: false },
  { name: "Benita-Martha Tamajong", email: "benita.tamajong@example.com", isAdmin: false },
  { name: "Carine Njonjo", email: "carine.njonjo@example.com", isAdmin: false },
  { name: "Valentine Egbiremon", email: "valentine.egbiremon@example.com", isAdmin: false },
  { name: "Linda Nduneseokwu", email: "linda.nduneseokwu@example.com", isAdmin: false },
  { name: "Emmanuella Abeck", email: "emmanuella.abeck@example.com", isAdmin: false },
  { name: "Blessing Osayomore", email: "blessing.osayomore@example.com", isAdmin: false },
  { name: "Teju Adelagunja", email: "teju.adelagunja@example.com", isAdmin: false },
  { name: "Deborah Ebin", email: "deborah.ebin@example.com", isAdmin: false },
  { name: "Nicole Atemnkeng", email: "nicole.atemnkeng@example.com", isAdmin: false },
  { name: "Ibrahim Saliu", email: "ibrahim.saliu@example.com", isAdmin: false },
  { name: "Marlene Okojie", email: "marlene.okojie@example.com", isAdmin: false },
  { name: "Solomon Williams", email: "solomon.williams@example.com", isAdmin: false },
  { name: "Tiekena McKoy-Harriott", email: "tiekena.mckoy@example.com", isAdmin: false },
  { name: "Chidi Akpamgbo", email: "chidi.akpamgbo@example.com", isAdmin: false },
  { name: "Tina Mulenga", email: "tina.mulenga@example.com", isAdmin: false },
  { name: "Amadin", email: "amadin@example.com", isAdmin: false },
  { name: "Maureen D Briggs", email: "maureen.briggs@example.com", isAdmin: false },
  { name: "Patrice Smith", email: "patrice.smith@example.com", isAdmin: false }
];

const memberTargets = {
  "Ife Williams": { bibleReading: "5 Chapters", fasting: "3 Per Week", morningIntimacy: "120mins", midnightPrayer: "60mins", meditation: "30mins" },
  "Abraham Sholola": { bibleReading: "3 Chapters", fasting: "3 Per Week", morningIntimacy: "45mins", midnightPrayer: "60mins", meditation: "15mins" },
  "Olumayowa Sholola": { bibleReading: "1 Chapter", fasting: "Not now", morningIntimacy: "15mins", midnightPrayer: "45mins", meditation: "10mins" },
  "Idorenyin Godfrey": { bibleReading: "4 Chapters", fasting: "2 Per Week", morningIntimacy: "30mins", midnightPrayer: "30mins", meditation: "20mins" },
  "Rose Belle Benjamin": { bibleReading: "2 Chapters", fasting: "2 Per Week", morningIntimacy: "30mins", midnightPrayer: "30mins", meditation: "10mins" },
  "Jean Claude Abeck": { bibleReading: "5 Chapters", fasting: "3 Per Week", morningIntimacy: "15mins", midnightPrayer: "60mins", meditation: "20mins" },
  "Clara Okechukwu": { bibleReading: "5 Chapters", fasting: "3 Per Week", morningIntimacy: "45mins", midnightPrayer: "60mins", meditation: "20mins" },
  "Vimbayi Munangagwa": { bibleReading: "2 Chapters", fasting: "2 Per Week", morningIntimacy: "30mins", midnightPrayer: "30mins", meditation: "20mins" },
  "Adedotun Adeyemi": { bibleReading: "2 Chapters", fasting: "3 Per Week", morningIntimacy: "30mins", midnightPrayer: "30mins", meditation: "15mins" },
  "Vivian Okobiah": { bibleReading: "1 Chapter", fasting: "1 per Week", morningIntimacy: "30mins", midnightPrayer: "30mins", meditation: "20mins" },
  "Funmilola Adesote": { bibleReading: "5 Chapters", fasting: "2 Per Week", morningIntimacy: "30mins", midnightPrayer: "30mins", meditation: "30mins" },
  "Rhoda Segbaya": { bibleReading: "3 Chapters", fasting: "1 per Week", morningIntimacy: "30mins", midnightPrayer: "30mins", meditation: "15mins" },
  "Richmond Adufu": { bibleReading: "3 Chapters", fasting: "2 Per Week", morningIntimacy: "30mins", midnightPrayer: "60mins", meditation: "30mins" },
  "Agnes Aryee": { bibleReading: "3 Chapters", fasting: "2 Per Week", morningIntimacy: "60mins", midnightPrayer: "60mins", meditation: "30mins" },
  "Emily Zeh Behl": { bibleReading: "3 Chapters", fasting: "2 Per Week", morningIntimacy: "45mins", midnightPrayer: "60mins", meditation: "20mins" },
  "Flora Agbaje": { bibleReading: "4 Chapters", fasting: "2 Per Week", morningIntimacy: "60mins", midnightPrayer: "60mins", meditation: "20mins" },
  "Julie Bob": { bibleReading: "3 Chapters", fasting: "3 Per Week", morningIntimacy: "30mins", midnightPrayer: "30mins", meditation: "30mins" },
  "Precious Ayomide": { bibleReading: "4 Chapters", fasting: "3 Per Week", morningIntimacy: "30mins", midnightPrayer: "30mins", meditation: "30mins" },
  "Uyi Okomhanru": { bibleReading: "5 Chapters", fasting: "2 Per Week", morningIntimacy: "60mins", midnightPrayer: "60mins", meditation: "15mins" },
  "Margret Abu": { bibleReading: "2 Chapters", fasting: "3 Per Week", morningIntimacy: "30mins", midnightPrayer: "60mins", meditation: "30mins" },
  "Tolulope Jose": { bibleReading: "2 Chapters", fasting: "1 per Week", morningIntimacy: "30mins", midnightPrayer: "30mins", meditation: "15mins" },
  "Lola Elue": { bibleReading: "3 Chapters", fasting: "3 Per Week", morningIntimacy: "45mins", midnightPrayer: "60mins", meditation: "30mins" },
  "Cynthia Ogiugo": { bibleReading: "5 Chapters", fasting: "3 Per Week", morningIntimacy: "60mins", midnightPrayer: "60mins", meditation: "15mins" },
  "Melisa Odigie": { bibleReading: "2 Chapters", fasting: "2 Per Week", morningIntimacy: "60mins", midnightPrayer: "60mins", meditation: "15mins" },
  "Marsha Pierre": { bibleReading: "2 Chapters", fasting: "1 per Week", morningIntimacy: "60mins", midnightPrayer: "30mins", meditation: "10mins" },
  "Janet Olugbodi": { bibleReading: "2 Chapters", fasting: "3 Per Week", morningIntimacy: "60mins", midnightPrayer: "45mins", meditation: "20mins" },
  "Niyi Akinpelu": { bibleReading: "2 Chapters", fasting: "2 Per Week", morningIntimacy: "45mins", midnightPrayer: "60mins", meditation: "15mins" },
  "Jean Anipah": { bibleReading: "3 Chapters", fasting: "3 Per Week", morningIntimacy: "30mins", midnightPrayer: "60mins", meditation: "20mins" },
  "Quinta Mungyeh": { bibleReading: "3 Chapters", fasting: "3 Per Week", morningIntimacy: "30mins", midnightPrayer: "60mins", meditation: "15mins" },
  "Oyindamola Oyinlola": { bibleReading: "3 Chapters", fasting: "2 Per Week", morningIntimacy: "30mins", midnightPrayer: "60mins", meditation: "10mins" },
  "Oluwafunke Odoma": { bibleReading: "2 Chapters", fasting: "Not Needed", morningIntimacy: "60mins", midnightPrayer: "60mins", meditation: "15mins" },
  "Progress NNabuchi": { bibleReading: "2 Chapters", fasting: "1 per Week", morningIntimacy: "60mins", midnightPrayer: "60mins", meditation: "10mins" },
  "David Asamoah": { bibleReading: "2 Chapters", fasting: "2 Per Week", morningIntimacy: "60mins", midnightPrayer: "60mins", meditation: "10mins" }
};

export async function seedRealData() {
  try {
    console.log("Starting real data seeding...");

    // Find or create the default community
    let [community] = await db.select().from(communities).limit(1);
    if (!community) {
      // First we need an institution
      let [institution] = await db.select().from(institutions).limit(1);
      if (!institution) {
        [institution] = await db.insert(institutions).values({
          name: "UnderShep Church"
        }).returning();
      }
      
      [community] = await db.insert(communities).values({
        institutionId: institution.id,
        name: "UnderShep Community",
        isPrivate: false
      }).returning();
    }

    // Hash password for all users (using "password123" as default)
    const hashedPassword = await hashPassword("password123");

    // Create all members
    const createdUsers = [];
    for (const member of realMembers) {
      try {
        const [user] = await db.insert(users).values({
          email: member.email,
          displayName: member.name,
          passwordHash: hashedPassword,
        }).returning();
        
        // Create membership with appropriate role
        await db.insert(memberships).values({
          userId: user.id,
          communityId: community.id,
          role: member.isAdmin ? "CommunityModerator" : "Member"
        });

        createdUsers.push(user);
        console.log(`Created user: ${member.name}`);
      } catch (error) {
        console.log(`User ${member.name} might already exist, skipping...`);
      }
    }

    // Create discipline templates
    const disciplines = [
      { key: "bibleReading", label: "Bible Reading", unit: "chapters", order: 1 },
      { key: "fasting", label: "Fasting", unit: "per week", order: 2 },
      { key: "morningIntimacy", label: "Morning Intimacy", unit: "minutes", order: 3 },
      { key: "midnightPrayer", label: "Midnight Intercessory Prayer", unit: "minutes", order: 4 },
      { key: "meditation", label: "Meditation", unit: "minutes", order: 5 },
      { key: "monthlyRetreat", label: "1 Day Monthly Retreat", unit: "yes/no", order: 6, isDailyGrid: false },
      { key: "prayerWalk", label: "Prayer Walk", unit: "yes/no", order: 7, isDailyGrid: false },
      { key: "evangelism", label: "Evangelism", unit: "yes/no", order: 8, isDailyGrid: false },
      { key: "silenceHour", label: "1hr of Silence", unit: "yes/no", order: 9, isDailyGrid: false }
    ];

    for (const discipline of disciplines) {
      try {
        await db.insert(disciplineTemplates).values({
          communityId: community.id,
          key: discipline.key,
          label: discipline.label,
          unit: discipline.unit,
          isNumeric: false,
          isDailyGrid: discipline.isDailyGrid !== false,
          order: discipline.order
        });
        console.log(`Created discipline template: ${discipline.label}`);
      } catch (error) {
        console.log(`Discipline ${discipline.label} might already exist, skipping...`);
      }
    }

    // Create user discipline targets
    const allUsers = await db.select().from(users);
    for (const user of allUsers) {
      const targets = memberTargets[user.displayName as keyof typeof memberTargets];
      if (targets) {
        try {
          await db.insert(userDisciplineTargets).values({
            userId: user.id,
            communityId: community.id,
            bibleReading: targets.bibleReading,
            fasting: targets.fasting,
            morningIntimacy: targets.morningIntimacy,
            midnightPrayer: targets.midnightPrayer,
            meditation: targets.meditation
          });
          console.log(`Created targets for: ${user.displayName}`);
        } catch (error) {
          console.log(`Targets for ${user.displayName} might already exist, skipping...`);
        }
      }
    }

    // Create sample daily tracking data for a few members
    const sampleTrackingData = {
      "Abraham Sholola": {
        1: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Partially", midnightPrayer: "Yes", meditation: "Yes" },
        2: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Partially" },
        3: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" },
        4: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" },
        5: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Partially" },
        6: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" },
        7: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" },
        8: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" },
        9: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" },
        10: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" }
      },
      "Olumayowa Sholola": {
        1: { bibleReading: "Yes", fasting: "Partially", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" },
        2: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" },
        3: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" },
        4: { bibleReading: "Yes", fasting: "Yes", morningIntimacy: "Partially", midnightPrayer: "Yes", meditation: "Yes" },
        5: { bibleReading: "Partially", fasting: "Yes", morningIntimacy: "Yes", midnightPrayer: "Yes", meditation: "Yes" }
      }
    };

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    for (const user of allUsers) {
      const trackingData = sampleTrackingData[user.displayName as keyof typeof sampleTrackingData];
      if (trackingData) {
        try {
          // Create daily log with sample data
          await db.insert(dailyLogs).values({
            userId: user.id,
            communityId: community.id,
            month: currentMonth,
            year: currentYear,
            entries: {},
            dayStatus: trackingData
          });
          console.log(`Created tracking data for: ${user.displayName}`);
        } catch (error) {
          console.log(`Tracking data for ${user.displayName} might already exist, skipping...`);
        }
      }
    }

    console.log("Real data seeding completed!");
  } catch (error) {
    console.error("Error seeding data:", error);
  }
}

seedRealData();