/**
 * ชื่อหน่วยการเรียนในแต่ละวิชา (ส่วนที่สองของรหัสหัวข้อ `<วิชา>.<หน่วย>.<ชื่อ>`)
 * หน้ารายวิชาใช้จัดกลุ่มหัวข้อ ถ้ามีหน่วยใหม่ที่ยังไม่อยู่ในรายการ จะแสดงเป็น "หัวข้ออื่น ๆ"
 */
const UNITS: Record<string, Record<string, string>> = {
  biology: { animals: "สัตว์", cells: "เซลล์", diversity: "ความหลากหลายและการจำแนก", ecology: "นิเวศวิทยา", evolution: "วิวัฒนาการ", foundations: "พื้นฐานชีววิทยา", genetics: "พันธุกรรม", health: "ชีววิทยากับสุขภาพ", humans: "ร่างกายมนุษย์", life: "สิ่งมีชีวิต", molecules: "ชีวโมเลกุล", plants: "พืช" },
  business: { accounting: "การบัญชี", communication: "การสื่อสารธุรกิจ", econ: "เศรษฐศาสตร์", entrepreneurship: "ผู้ประกอบการและอาชีพ", ethics: "จริยธรรมธุรกิจ", finance: "การเงินและต้นทุน", international: "การค้าระหว่างประเทศ", law: "กฎหมายธุรกิจ", marketing: "การตลาด", stats: "สถิติธุรกิจ" },
  chemistry: { "acids-bases": "กรด-เบส", analysis: "การวิเคราะห์", bonding: "พันธะเคมี", descriptive: "เคมีพรรณนา", equilibrium: "สมดุลเคมี", gases: "แก๊ส", industry: "เคมีอุตสาหกรรม", kinetics: "จลนพลศาสตร์เคมี", lab: "ปฏิบัติการ", materials: "วัสดุ", matter: "สสารและอะตอม", mixtures: "สารผสม", organic: "เคมีอินทรีย์", practice: "การแก้ปัญหา", reactions: "ปฏิกิริยาเคมี", redox: "รีดอกซ์", solutions: "สารละลาย", states: "สถานะของสาร", stoichiometry: "ปริมาณสารสัมพันธ์", thermochem: "อุณหเคมี", water: "น้ำ" },
  chinese: { culture: "วัฒนธรรม", grammar: "ไวยากรณ์", hanzi: "อักษรจีน", pinyin: "พินอินและเสียง", reading: "การอ่าน", vocab: "คำศัพท์และบทสนทนา", writing: "การเขียน" },
  computer: { ai: "ปัญญาประดิษฐ์", algorithms: "อัลกอริทึม", data: "ข้อมูล", design: "การออกแบบระบบ", games: "เกม", networks: "เครือข่าย", programming: "การเขียนโปรแกรม", projects: "โครงงาน", safety: "การใช้อย่างปลอดภัย", security: "ความมั่นคงปลอดภัย", society: "คอมพิวเตอร์กับสังคม", systems: "ระบบคอมพิวเตอร์", theory: "ทฤษฎีการคำนวณ", web: "เว็บ" },
  earthscience: { astronomy: "ดาราศาสตร์และอวกาศ", atmosphere: "บรรยากาศและอากาศ", geology: "ธรณีวิทยา", hazards: "ภัยธรรมชาติ", hydrosphere: "น้ำบนโลก", ocean: "มหาสมุทร", resources: "ทรัพยากร", systems: "ระบบโลก" },
  engineering: { circuits: "วงจรไฟฟ้า", control: "ระบบควบคุม", design: "การออกแบบ", drawing: "การเขียนแบบ", electronics: "อิเล็กทรอนิกส์", environmental: "วิศวกรรมสิ่งแวดล้อม", fluids: "กลศาสตร์ของไหล", geotech: "ธรณีเทคนิค", industrial: "วิศวกรรมอุตสาหการ", management: "การจัดการทางวิศวกรรม", manufacturing: "การผลิต", materials: "วัสดุ", mechanics: "กลศาสตร์", mining: "เหมืองแร่", process: "กระบวนการทางเคมี", professional: "วิชาชีพ", safety: "ความปลอดภัย", surveying: "การสำรวจ", thermo: "อุณหพลศาสตร์", transport: "ขนส่งและจราจร" },
  english: { culture: "วัฒนธรรม", grammar: "ไวยากรณ์", listening: "การฟัง", phonics: "เสียงและตัวอักษร", reading: "การอ่าน", speaking: "การพูด", vocabulary: "คำศัพท์", writing: "การเขียน" },
  health: { body: "ร่างกายของเรา", community: "สุขภาพชุมชน", consumer: "ผู้บริโภค", disease: "โรค", environment: "สิ่งแวดล้อม", family: "ครอบครัวและความสัมพันธ์", fitness: "สมรรถภาพ", growth: "การเจริญเติบโต", hygiene: "สุขบัญญัติ", movement: "การเคลื่อนไหวและนันทนาการ", nutrition: "โภชนาการ", safety: "ความปลอดภัย", sport: "กีฬา", technology: "เทคโนโลยีกับสุขภาพ" },
  management: { hr: "ทรัพยากรมนุษย์", operations: "การดำเนินงานและลีน", org: "องค์การและภาวะผู้นำ", principles: "หลักการจัดการ", project: "การจัดการโครงการ", public: "รัฐประศาสนศาสตร์", quality: "การจัดการคุณภาพ", research: "ระเบียบวิธีวิจัย", strategy: "กลยุทธ์" },
  math: { algebra: "พีชคณิต", algorithms: "อัลกอริทึม", calculus: "แคลคูลัส", de: "สมการเชิงอนุพันธ์", discrete: "คณิตศาสตร์ไม่ต่อเนื่อง", functions: "ฟังก์ชัน", geometry: "เรขาคณิต", linalg: "พีชคณิตเชิงเส้น", logic: "ตรรกะและเซต", measure: "การวัด", modelling: "การสร้างแบบจำลอง", number: "จำนวน", numerical: "วิธีเชิงตัวเลข", prob: "ความน่าจะเป็น", reasoning: "การให้เหตุผล", stats: "สถิติ" },
  physics: { dynamics: "แรงและการเคลื่อนที่", electricity: "ไฟฟ้า", energy: "พลังงาน", fields: "สนาม", fluids: "ของไหล", kinematics: "การเคลื่อนที่", light: "แสง", magnetism: "แม่เหล็ก", matter: "สสาร", modern: "ฟิสิกส์ยุคใหม่", momentum: "โมเมนตัม", nuclear: "ฟิสิกส์นิวเคลียร์", rotation: "การหมุน", thermal: "ความร้อน", units: "หน่วยและการวัด", waves: "คลื่น" },
  science: { inquiry: "การสืบเสาะ", nature: "ธรรมชาติของวิทยาศาสตร์", society: "วิทยาศาสตร์กับสังคม" },
  technology: { design: "การออกแบบ", living: "เทคโนโลยีในชีวิต" },
  thai: { communication: "มารยาทการสื่อสาร", composition: "การเขียนเรียงความ", grammar: "หลักภาษา", listening: "การฟัง", literature: "วรรณคดีและวรรณกรรม", poetry: "ร้อยกรองและคำคล้องจอง", reading: "การอ่าน", speaking: "การพูด", writing: "การเขียน" },
};

/** รหัสหน่วยของหัวข้อ เช่น `math.number.integers` → `number` */
export const unitSlug = (topicId: string): string => topicId.split(".")[1] ?? "";

/** ชื่อหน่วยภาษาไทย หรือ null ถ้ายังไม่มีชื่อ */
export const unitLabel = (subject: string, topicId: string): string | null => UNITS[subject]?.[unitSlug(topicId)] ?? null;
