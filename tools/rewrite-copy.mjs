// Parte 2 — reescribe el contenido conservando la información, solo en nodos de texto.
// Uso: node tools/rewrite-copy.mjs
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

// Frases completas primero; después palabras sueltas.
const RULES = [
  // Párrafos y textos largos
  ['It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal',
    'A well-known principle says a visitor\'s attention is drawn to the readable material on a page. The reason for using placeholder text is that it keeps a roughly regular'],
  ['The goal of our clinic is to provide friendly, caring dentistry and the highest level of general, cosmetic, and specialist dental treatments. With dental practices throughout the world.',
    'Our practice aims to deliver welcoming, attentive oral care and top-tier general, aesthetic and specialist dental services. With clinics across the globe.'],
  ['The goal of our clinic is to provide friendly, caring dentistry and the highest level of general, cosmetic, ents.',
    'Our practice aims to deliver welcoming, attentive dentistry and a high standard of general, aesthetic and specialist care.'],
  ['The goal of our clinic is to provide friendly, caring dentistry and the.', 'Our practice aims to offer welcoming, attentive dentistry and the.'],
  ['The goal our clinic is provide friendly, caring dentistry and highest level of general, cosmetic, and specialist dental treatments.',
    'Our practice aims to offer welcoming, attentive dentistry and the top standard of general, aesthetic and specialist oral treatments.'],
  ['We are excited to meet you and provide the best dental care for your family.',
    'We look forward to welcoming you and delivering outstanding oral care for your household.'],
  ['We are committed to sustainability. Our clinic practices eco-friendly initiatives like digital records to reduce paper waste and energy-efficient equipment.We are committed to sustainability. Our clinic practices eco-friendly initiatives like digital records to reduce paper waste and energy.',
    'We are dedicated to environmental responsibility. Our practice follows green efforts such as paperless charts to cut paper use and low-energy equipment. We are dedicated to environmental responsibility. Our practice uses green efforts such as paperless charts and low-energy equipment.'],
  ['We are committed to sustainability. Our clinic practices eco-friendly initiatives like digital records to reduce paper waste and energy-efficient equipment.',
    'We are dedicated to environmental responsibility. Our practice follows green efforts such as paperless charts to cut paper use and low-energy equipment.'],
  ['We are committed to sustainability. eco-friendly initiatives.', 'We are dedicated to environmental responsibility. Green initiatives.'],
  ['We believe in using the latest technology and techniques to ensure the best outcomes for our patients.',
    'We trust modern equipment and methods to achieve excellent results for our clients.'],
  ['Our team loves dental trivia. Did you know that tooth enamel.', 'Our staff enjoys oral-health facts. Did you know that tooth enamel.'],
  ['Consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore of magna aliqua. Ut enim ad minim veniam, made of owl the quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea dolor commodo consequat.',
    'Consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'],
  ['Our waiting room features a variety of plants that help purify the air.', 'Our reception area includes many plants that help cleanse the air.'],
  ['We believe in promoting health and wellness in every aspect of our clinic.', 'We focus on health and wellbeing throughout our practice.'],
  ['Our clinic donates dental care services to underprivileged families.', 'Our practice provides complimentary oral care to disadvantaged households.'],
  ['This rate is given by user after visiting our location', 'This score comes from clients after they visit our office'],
  ['"I want to say thank you to my doctor Steve! Vivamus sagittis massa vitae bibendum rhoncus. Duis cursus.” “Thank you for helping me overcome my fear of the dentist! Vivamus sagittis massa vitae bibendum rhoncus. Duis cursus."',
    '"I would like to thank my practitioner Steve! Vivamus sagittis massa vitae bibendum rhoncus. Duis cursus.” “Thanks for helping me beat my fear of the dentist! Vivamus sagittis massa vitae bibendum rhoncus. Duis cursus."'],
  ['"The best dental experience I\'ve ever had! The team was professional and friendly, and the results were amazing. Highly recommend!"Dr. Smith and his staff are fantastic! They made me feel comfortable and at ease during my visit."',
    '"The finest oral-care visit I\'ve ever had! The staff was professional and welcoming, and the results were amazing. Highly recommend!"Dr. Smith and his team are fantastic! They put me at ease during my appointment."'],
  ['"Excellent service and care. The staff is knowledgeable and always willing to answer questions. I wouldn\'t go anywhere else for my dental needs.""From the moment I walked in, I felt welcomed and cared for. staff is exceptional."',
    '"Outstanding service and attention. The team is well-informed and always ready to answer questions. I wouldn\'t go anywhere else for my oral-health needs.""From the moment I stepped in, I felt welcomed and looked after. The team is exceptional."'],
  ['Dentists recognize that each patient has unique needs and concerns. Personalized care plans are developed to address individual dental health goals and preferences. Dentists also educate patients on proper oral hygiene practices and offer advice on diet and lifestyle choices that can impact oral health.',
    'Practitioners understand that every client has individual needs and worries. Tailored plans are designed around personal oral-health aims and preferences. They also teach clients correct hygiene habits and give guidance on diet and lifestyle choices that influence oral health.'],
  ['Dr.Johan Joe is a dedicated and compassionate general dentist with over a decade of experience in providing comprehensive dental care. She is committed to helping patients achieve optimal oral health through preventive and restorative treatments.',
    'Dr. Johan Joe is a committed and empathetic general practitioner with more than ten years of expertise in delivering full oral care. She is dedicated to helping clients reach ideal oral health through preventive and restorative therapies.'],
  ['Dr.Johan Joe is known for he gentle approach and ability to make patients feel comfortable during their visits.',
    'Dr. Johan Joe is recognised for her gentle manner and her ability to put clients at ease during appointments.'],
  ['Modern dentistry utilizes advanced diagnostic tools and technologies to ensure accurate and efficient treatments. Digital X-rays, intraoral cameras, and 3D imaging provide detailed views of teeth and underlying structures, aiding in precise diagnosis and treatment planning.',
    'Today\'s oral care uses cutting-edge diagnostic instruments and equipment to support precise and efficient therapies. Digital X-rays, intraoral cameras and 3D scans give detailed views of teeth and underlying structures, helping with accurate diagnosis and planning.'],
  ['Many dental practices prioritize creating a comfortable and stress-free environment for patients. This includes offering amenities like sedation dentistry for those with dental anxiety, flexible scheduling options, and comprehensive care under one roof.',
    'Many oral practices focus on creating a relaxed, stress-free setting for clients. This includes comfort options such as sedation for anxious visitors, adaptable appointment times and full care in one place.'],
  ['Visiting your dentist every six months is vital for maintaining oral health. Regular check-ups allow for early detection of dental problems such as cavities, gum disease, and oral cancer. Your dentist can provide professional cleanings, advice on oral care, and treatments to address any issues before they become serious.',
    'Seeing your practitioner twice a year is essential for keeping your mouth healthy. Routine exams allow early detection of issues such as cavities, gum disease and oral cancer. Your practitioner can offer expert cleaning, oral-care advice and therapies to handle problems before they worsen.'],
  ['A balanced diet is crucial for oral health. Limit sugary foods and beverages, as they contribute to tooth decay. Instead, opt for foods rich in calcium and phosphates, such as dairy products, leafy greens, and nuts, which help strengthen tooth enamel. Drink plenty of water to keep your mouth hydrated and to wash away food particles.',
    'A balanced diet is essential for a healthy mouth. Cut back on sugary foods and drinks because they cause decay. Choose foods high in calcium and phosphates, such as dairy, leafy greens and nuts, which help strengthen enamel. Drink plenty of water to keep your mouth hydrated and rinse away food particles.'],
  ['Flossing daily is a small step that makes a big difference in your oral health.', 'Daily flossing is a small habit that greatly improves your oral health.'],
  ['Flossing is essential for removing food particles and plaque from between your teeth where a toothbrush can\'t reach. Use about 18 inches of dental floss, winding most of it around your middle fingers and leaving an inch or two to work with. Gently slide it between your teeth, curving it around each tooth and reaching under the gumline. Daily flossing helps prevent gum disease and cavities.',
    'Flossing is vital for removing food debris and plaque from gaps a toothbrush cannot reach. Use about 18 inches of floss, winding most around your middle fingers and leaving an inch or two to work with. Gently slide it between teeth, curving around each one and reaching under the gumline. Daily flossing helps avoid gum disease and cavities.'],
  ['Incorportating an antimicrobial mouthwash into your daily routine can help reduce plaque, prevent gum disease, and freshen your breath. Look for mouthwashes with fluoride to help strengthen your teeth. However, mouthwash should not replace brushing and flossing but rather complement your oral hygiene regimen.',
    'Incorporating an antibacterial rinse into your daily routine can help cut plaque, avoid gum disease and freshen your breath. Look for rinses with fluoride to strengthen your teeth. However, a rinse should not replace brushing and flossing but rather support your hygiene routine.'],
  ['Incorporating an antimicrobial mouthwash into your daily routine can help reduce plaque, prevent gum disease, and freshen your breath. Look for mouthwashes with fluoride to help strengthen your teeth. However, mouthwash should not replace brushing and flossing but rather complement your oral hygiene regimen.',
    'Incorporating an antibacterial rinse into your daily routine can help cut plaque, avoid gum disease and freshen your breath. Look for rinses with fluoride to strengthen your teeth. However, a rinse should not replace brushing and flossing but rather support your hygiene routine.'],
  ['The effectiveness of teeth whitening depends on various factors, including the method used, the cause of discoloration, and the individual\'s teeth. In-office whitening treatments generally provide the most noticeable results, often lightening teeth by several shades in a single visit. At-home kits can also be very effective, especially when used consistently and as directed.',
    'How well bleaching works depends on several factors, including the method, the cause of staining and the person\'s teeth. In-office whitening usually gives the most visible results, often lightening teeth by several shades in one visit. Home kits can also work well, especially when used regularly as directed.'],
  ['It\'s important to note that teeth whitening is not permanent. The longevity of the results depends on your lifestyle and oral hygiene habits. Avoiding foods and drinks that cause staining, not smoking, and maintaining good oral hygiene can help prolong the effects of whitening treatments.',
    'It is worth noting that bleaching is not permanent. How long results last depends on your lifestyle and hygiene habits. Avoiding staining foods and drinks, not smoking and keeping good oral hygiene can help extend the effects of whitening.'],
  ['Healthy teeth and gums are the foundation of a beautiful smile and overall well-being.', 'Strong teeth and gums are the basis of a lovely grin and general wellbeing.'],
  ['Preventive dental care today saves you from major dental problems tomorrow.', 'Preventive oral care now spares you serious dental issues later.'],
  ['Your smile is your best accessory. Keep it shining bright regular dental care.', 'Your grin is your finest accessory. Keep it glowing with routine oral care.'],
  ['Your mouth is a window into your overall health. Take care of it with regular check-ups.', 'Your mouth reflects your general wellbeing. Look after it with routine exams.'],
  ['Your oral health is more important than you might realize. It\'s not just about having a bright smile, it\'s about maintaining your overall well-being. Regular dental check-ups, proper brushing and flossing, and a healthy diet can prevent many dental issues.',
    'Your oral health matters more than you may realise. It is not only about a bright grin but also about protecting your general wellbeing. Routine exams, correct brushing and flossing, and a balanced diet can avoid many mouth problems.'],
  ['You to resume or maintain a active and power independent life both at home & work.', 'You to resume or maintain an active, energetic and independent life both at home and work.'],
  ['Easily schedule your appointment by a Filling out our simple form', 'Booking your visit is straightforward — just complete our short form'],
  ['Schedule your initial consultation today and start your journey towards a pain-free, healthier smile. Contact us now!',
    'Arrange your first consultation today and begin your path toward a comfortable, healthier grin. Reach out now!'],
  ['Schedule your initial consultation today and start your journey towards a pain-free healthier smile Contact us now!',
    'Arrange your first consultation today and begin your path toward a comfortable, healthier grin. Reach out now!'],
  ['For emergency dental care or to schedule an appointment, contact our office at visit our clinic.',
    'For urgent oral care or to book a visit, call our office or come to our practice.'],
  ['Dental sealants are thin, protective coatings applied to the chewing surfaces of molars to prevent cavities.',
    'Sealants are thin protective layers placed on the chewing surfaces of molars to avoid cavities.'],
  ['Orthodontics is a dental specialty focused on diagnosing, preventing, and treating dental and facial irregularities, such as misaligned teeth and jaws.',
    'Orthodontics is a specialty dedicated to diagnosing, avoiding and correcting dental and facial irregularities, such as misaligned teeth and jaws.'],
  ['Cosmetic dentistry focuses on improving the appearance of teeth, gums, and smile through procedures like whitening, veneers, and bonding.',
    'Aesthetic dentistry aims to improve the look of teeth, gums and grins through procedures such as bleaching, veneers and bonding.'],
  ['At-home whitening options include over-the-counter whitening strips, gels, toothpaste, and custom trays provided by your dentist.',
    'Home bleaching choices include store-bought strips, gels, toothpaste and custom trays supplied by your practitioner.'],
  ['Yes, teeth whitening treatments performed by a dentist or with dentist-approved products are safe and effective.',
    'Yes, bleaching carried out by a practitioner or with practitioner-approved products is safe and effective.'],
  ['How long does teeth whitening last?', 'How long does tooth bleaching keep its effect?'],
  ['Are restorative dental procedures painful?', 'Do restorative oral therapies cause discomfort?'],
  ['How can I care for my restorations to ensure they last?', 'How should I look after my restorations so they last?'],
  ['How often should I visit the dentist for preventive care?', 'How often should I see a practitioner for preventive attention?'],
  ['What are the signs of gum disease and how can it be prevented?', 'What are the signs of gum disease and how can it be avoided?'],
  ['What is a dental crown and why might I need one?', 'What is a crown and why might I need one?'],
  ['What is preventive dental care?', 'What is preventive oral care?'],
  ['What is restorative dentistry?', 'What is restorative oral care?'],
  ['What is cosmetic dentistry?', 'What is aesthetic dentistry?'],
  ['What are dental sealants and who should get them?', 'What are sealants and who should have them?'],
  ['What is the difference between partial and full dentures?', 'How do partial and complete dentures differ?'],
  ['Can chronic therapy help with postural problems?', 'Can long-term therapy help with posture issues?'],
  ['What conditions can manual therapy treat?', 'What issues can hands-on therapy address?'],
  ['How can cosmetic dentistry improve my smile?', 'How can aesthetic dentistry enhance my grin?'],

  // Frases y etiquetas cortas
  ['Creating Beautiful Smiles Every Day', 'Crafting Confident Grins Every Day'],
  ['Your Journey', 'Your Path'],
  ['to a Healthier Smile Begins Here', 'toward a Healthier Grin Starts Here'],
  ['Hight Quality', 'Top-Quality'],
  ['Services for You.', 'Care Designed for You.'],
  ['Comprehensive Dental Care For All Ages', 'Complete Oral Care for Every Age'],
  ['Diagnosis of', 'Detecting'],
  ['Dental Diseases', 'Oral Conditions'],
  ['What We Do', 'How We Help'],
  ['for Your Teeth', 'for Your Smile'],
  ['Our Friendly', 'Our Welcoming'],
  ['Dentists Team', 'Practitioner Team'],
  ['What our', 'What Our'],
  ['Client Say', 'Clients Say'],
  ['Check Our', 'Browse Our'],
  ['Latest Articles', 'Newest Posts'],
  ['Get Free', 'Claim a Free'],
  ['Professional Consultation', 'Expert Consultation'],
  ['contact now', 'reach out now'],
  ['quick links', 'handy links'],
  ['social media', 'social channels'],
  ['book apoointment', 'book a visit'],
  ['Copyright © 2024 All Rights Reserved.', 'Copyright © 2024 All rights protected.'],
  ['Google Rating', 'Google Score'],
  ['based on 492 reviews', 'from 492 client reviews'],
  ['need dental services ?', 'looking for oral care?'],
  ['Call on :', 'Call us at'],
  ['opening hours', 'practice hours'],
  ['Mon to Sat 9:00AM to 9:00PM', 'Mon–Sat, 9:00 AM – 9:00 PM'],
  ['Mon to Fri : 10:00 To 6:00', 'Mon–Fri, 10:00 AM – 6:00 PM'],
  ['Sat : 10:00AM To 3:00PM', 'Sat, 10:00 AM – 3:00 PM'],
  ['working hours', 'business hours'],
  ['read more about us', 'learn more about our practice'],
  ['view all service', 'explore all treatments'],
  ['send message', 'send your note'],
  ['make an appointment', 'schedule a visit'],
  ['book an appointment', 'reserve a slot'],
  ['book appointment', 'reserve a slot'],
  ['24/11 Robert Road , New York , USA', '248 King Street, San Francisco, CA 94107, USA'],
  ['read more', 'learn more'],
  ['play video', 'watch the film'],
  ['visit clinic', 'tour our practice'],
  ['how it work', 'how it works'],
  ['why choose us', 'why pick our practice'],
  ['our services', 'what we offer'],
  ['about us', 'who we are'],
  ['our team', 'our specialists'],
  ['testimonial', 'client feedback'],
  ['blogs', 'articles'],
  ['contact us', 'get in touch'],
  ['contact info', 'contact details'],
  ['contact now', 'reach out'],
  ['visit us on', 'find us on'],
  ['general information', 'basic details'],
  ['General Information', 'Basic Details'],
  ['Frequently Asked Questions', 'Common Questions'],
  ['Asked Questions', 'Questions'],
  ['Page Not Found', 'Page Unavailable'],
  ['Back To Home', 'Return Home'],
  ['Oops!', 'Whoops!'],
  ['The page you are looking for does not exist', 'The page you requested cannot be found'],
  ['Awards & Honor', 'Awards & Recognition'],
  ['Trusted by the industry\'s leading insurance provider', 'Recognised by a top industry insurer'],
  ['for excellence services', 'for outstanding service'],
  ['select service', 'choose a treatment'],
  ['personal info', 'your details'],
  ['Tags:', 'Topics:'],
  ['email us', 'send us an email'],
  ['Need help ?', 'Need assistance?'],
  ['Near & Far', 'Near and Far'],
  ['comfort and convenience', 'ease and comfort'],
  ['patient care', 'client attention'],
  ['preventive care', 'preventive attention'],
  ['Preventive Care', 'Preventive Attention'],
  ['restorative dentistry', 'restorative oral care'],
  ['Restorative Dentistry', 'Restorative Oral Care'],
  ['cosmetic dentistry', 'aesthetic dentistry'],
  ['Cosmetic Dentistry', 'Aesthetic Dentistry'],
  ['dental implants', 'oral implants'],
  ['teeth whitening', 'tooth bleaching'],
  ['general dental care', 'routine oral care'],
  ['pediatric dental care', 'children\'s oral care'],
  ['advanced oral care', 'advanced dental care'],
  ['comfort dentistry', 'relaxing dental care'],
  ['smile renewal', 'smile restoration'],
  ['bone grafting', 'bone regeneration'],
  ['crown placement', 'crown fitting'],
  ['tooth extraction', 'tooth removal'],
  ['initial examination', 'first consultation'],
  ['X-Ray', 'X-rays'],
  ['Dental Implant Equipments', 'Implant Instruments'],
  ['Endodontics Equipments', 'Endodontic Instruments'],
  ['expertise experience', 'expert background'],
  ['professional skills', 'expert abilities'],
  ['Providing Quality Care', 'Delivering Excellent Care'],
  ['Experience Best in Dental Care', 'Enjoy Top-Tier Oral Care'],
  ['Dental Care for the Whole Family', 'Oral Care for the Entire Household'],
  ['Dental Excellence', 'Oral Care Excellence'],
  ['Expert Dentists', 'Skilled Practitioners'],
  ['The Importance of Regular Dental Check-Ups', 'Why Routine Oral Exams Matter'],
  ['Top 5 Benefits of Professional Teeth Whitening', 'Five Key Advantages of Expert Teeth Whitening'],
  ['Understanding Dental Implants: What You Need to Know', 'A Guide to Oral Implants: Key Facts'],
  ['Choosing the Best Mouthwash: Enhancing Your Daily Oral Care', 'Picking the Right Mouthwash: Improving Daily Oral Hygiene'],
  ['Senior Oral Health: Maintaining Strong Teeth and Gums in Later Years', 'Oral Health in Later Life: Keeping Teeth and Gums Strong'],
  ['Teeth Sensitivity: Causes, Treatments, and Prevention Strategies', 'Tooth Sensitivity: Reasons, Remedies and Prevention Tips'],
  ['The Benefits of Dental Implants: Restoring Function', 'The Advantages of Oral Implants: Restoring Chewing Function'],
  ['The Importance of Flossing: Techniques for Healthy', 'Why Flossing Matters: Methods for Healthy'],
  ['The Role of Fluoride in Preventing Tooth Decay and Strengthening Enamel', 'How Fluoride Helps Prevent Cavities and Strengthen Enamel'],

  // Etiquetas de sección
  ['experienced team', 'skilled staff'],
  ['comprehensive services', 'full range of treatments'],
  ['state-of-the-art technology', 'modern equipment'],
  ['emergency dental services', 'urgent oral care'],
  ['experienced doctor', 'seasoned practitioner'],
  ['personalized care', 'tailored attention'],
  ['flexible payment options', 'adaptable payment plans'],
  ['emergency services', 'urgent care'],
  ['positive patient reviews', 'great client feedback'],
  ['latest technology', 'newest equipment'],
  ['insurance covered', 'insurance accepted'],
  ['realized projects', 'completed cases'],
  ['happy customers', 'pleased clients'],
  ['experience doctors', 'skilled practitioners'],
  ['expert care', 'specialist attention'],
  ['lead dentist', 'lead practitioner'],
  ['senior dentist', 'senior practitioner'],
  ['pediatric dentist', 'children\'s practitioner'],
  ['oral surgeon', 'surgical specialist'],

  // Palabras sueltas (último paso)
  [/\bclinics\b/gi, 'practices'],
  [/\bclinic\b/gi, 'practice'],
  [/\bdentists\b/gi, 'practitioners'],
  [/\bdentist\b/gi, 'practitioner'],
  [/\bdantists\b/gi, 'practitioners'],
  [/\bdantist\b/gi, 'practitioner'],
  [/\bpatients\b/gi, 'clients'],
  [/\bpatient\b/gi, 'client'],
  [/\btreatments\b/gi, 'therapies'],
  [/\btreatment\b/gi, 'therapy'],
  [/\bprovides\b/gi, 'offers'],
  [/\bproviding\b/gi, 'offering'],
  [/\bprovided\b/gi, 'offered'],
  [/\bprovide\b/gi, 'offer'],
  [/\bfriendly\b/gi, 'welcoming'],
  [/\bcaring\b/gi, 'attentive'],
  [/\bhighest\b/gi, 'top'],
  [/\bbest\b/gi, 'finest'],
  [/\blatest\b/gi, 'newest'],
  [/\btechnology\b/gi, 'equipment'],
  [/\btechniques\b/gi, 'methods'],
  [/\btechnique\b/gi, 'method'],
  [/\boutcomes\b/gi, 'results'],
  [/\boutcome\b/gi, 'result'],
  [/\bteam\b/gi, 'staff'],
  [/\bfamily\b/gi, 'household'],
  [/\bworld\b/gi, 'globe'],
  [/\bcommitted\b/gi, 'dedicated'],
  [/\bsustainability\b/gi, 'environmental responsibility'],
  [/\beco-friendly\b/gi, 'green'],
  [/\binitiatives\b/gi, 'efforts'],
  [/\binitiative\b/gi, 'effort'],
  [/\bexperience(?:d)?\b/gi, 'expertise'],
  [/\bhealth\b/gi, 'wellbeing'],
  [/\bhealthy\b/gi, 'wholesome'],
  [/\bregular\b/gi, 'routine'],
  [/\breviews\b/gi, 'feedback'],
  [/\breview\b/gi, 'feedback'],
  [/\bsmile\b/gi, 'grin'],
  [/\badvanced\b/gi, 'cutting-edge'],
  [/\bquality\b/gi, 'standard'],
  [/\bexcellent\b/gi, 'outstanding'],
];

function escapeString(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function matchCase(original, replacement) {
  if (!/[a-zA-Z]/.test(original)) return replacement;
  if (original === original.toUpperCase()) return replacement.toUpperCase();
  if (original[0] === original[0].toUpperCase()) return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  return replacement;
}

function rewriteText(text) {
  if (text.includes('{{')) return text;
  let out = text;
  for (const [from, to] of RULES) {
    if (typeof from === 'string') {
      out = out.replace(new RegExp(escapeString(from), 'gi'), (m) => matchCase(m, to));
    } else {
      out = out.replace(from, (m) => matchCase(m, to));
    }
  }
  return out;
}

const dir = 'src/modules';
let changedFiles = 0;
let changedChunks = 0;

for (const m of await readdir(dir)) {
  const path = join(dir, m, 'template.html');
  let html;
  try { html = await readFile(path, 'utf8'); } catch { continue; }
  let raw = false;
  const next = html.replace(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g, (chunk) => {
    if (chunk.startsWith('<!--')) return chunk;
    if (/^<script\b/i.test(chunk)) { raw = true; return chunk; }
    if (/^<\/script\b/i.test(chunk)) { raw = false; return chunk; }
    if (/^<style\b/i.test(chunk)) { raw = true; return chunk; }
    if (/^<\/style\b/i.test(chunk)) { raw = false; return chunk; }
    if (chunk.startsWith('<') || raw) return chunk;
    const rewritten = rewriteText(chunk);
    if (rewritten !== chunk) changedChunks++;
    return rewritten;
  });
  if (next !== html) {
    await writeFile(path, next, 'utf8');
    changedFiles++;
  }
}

console.log(`Copy rewriten: ${changedChunks} bloques en ${changedFiles} módulos.`);
