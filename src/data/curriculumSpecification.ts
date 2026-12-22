export interface CurriculumSpecification {
  courseCode: string;
  courseTitleTh: string;
  courseTitleEn: string;
  curriculumLevel: string;
  curriculumYear: string;
  credits: string; // '2-0-2'
  totalPeriods: number; // 36 คาบ
  governingBody: string;
  ministry: string;
  courseDescription: string;
  courseObjectives: {
    id: number;
    text: string;
  }[];
  courseCompetencies: {
    id: number;
    text: string;
  }[];
  evaluationCriteria: {
    category: string;
    weight: number;
    description: string;
  }[];
  unitsMatrix: {
    unitNumber: number;
    unitTitle: string;
    periods: number;
    kScore: number; // ความรู้
    pScore: number; // ทักษะกระบวนการ
    aScore: number; // จิตพิสัย
    totalScore: number;
    targetVocationalFields: string[];
  }[];
}

export const VOCATIONAL_MATH_CURRICULUM: CurriculumSpecification = {
  courseCode: '20000-1401',
  courseTitleTh: 'คณิตศาสตร์พื้นฐานอาชีพ',
  courseTitleEn: 'Basic Mathematics for Occupations',
  curriculumLevel: 'ประกาศนียบัตรวิชาชีพ (ปวช.)',
  curriculumYear: 'พุทธศักราช 2562 (ปรับปรุง พ.ศ. 2567)',
  credits: '2-0-2 (2 หน่วยกิต: ทฤษฎี 2 คาบ - ปฏิบัติ 0 คาบ - ศึกษาค้นคว้าด้วยตนเอง 2 ชม./สัปดาห์)',
  totalPeriods: 36,
  governingBody: 'สำนักงานคณะกรรมการการอาชีวศึกษา (สอศ.)',
  ministry: 'กระทรวงศึกษาธิการ',
  courseDescription: 'ศึกษาและฝึกทักษะกระบวนการทางคณิตศาสตร์เกี่ยวกับสมการเชิงเส้นตัวแปรเดียว ระบบสมการเชิงเส้นสองตัวแปร อัตราส่วน สัดส่วน และร้อยละ การประยุกต์ของร้อยละในงานอาชีพและชีวิตประจำวัน การแปรผันตรง การแปรผกผัน และการแปรผันเกี่ยวเนื่อง สถิติเบื้องต้น การแจกแจงความถี่ การนำเสนอข้อมูล และการวัดแนวโน้มเข้าสู่ส่วนกลาง เพื่อนำไปประยุกต์ใช้ในการแก้ปัญหาทางวิชาชีพและเป็นพื้นฐานในการศึกษาต่อ',
  courseObjectives: [
    {
      id: 1,
      text: 'รู้ เข้าใจ และจดจำบทนิยาม กฎ สูตร ทฤษฎีบท และสมบัติทางคณิตศาสตร์พื้นฐานที่เกี่ยวข้องกับงานอาชีพ'
    },
    {
      id: 2,
      text: 'มีทักษะกระบวนการคิดคำนวณ การวิเคราะห์ การแก้ปัญหา และการประยุกต์ใช้คณิตศาสตร์ในงานช่างอุตสาหกรรม พาณิชยกรรม และวิชาชีพต่าง ๆ'
    },
    {
      id: 3,
      text: 'มีเจตคติที่ดีต่อวิชาคณิตศาสตร์ มีความละเอียดรอบคอบในการปฏิบัติงาน มีวินัย ความซื่อสัตย์ และมีความรับผิดชอบต่อตนเองและสังคม'
    }
  ],
  courseCompetencies: [
    {
      id: 1,
      text: 'คำนวณและแก้ปัญหาเกี่ยวกับสมการเชิงเส้นตัวแปรเดียวและระบบสมการเชิงเส้นสองตัวแปรตามเงื่อนไขที่กำหนด'
    },
    {
      id: 2,
      text: 'ประยุกต์ใช้อัตราส่วน สัดส่วน และร้อยละในการคำนวณต้นทุน กำไร ดอกเบี้ย และการผสมวัสดุในงานอาชีพ'
    },
    {
      id: 3,
      text: 'คำนวณและแก้ปัญหาเกี่ยวกับการแปรผันตรง การแปรผกผัน และการแปรผันเกี่ยวเนื่องในงานช่างและฟิสิกส์ประยุกต์'
    },
    {
      id: 4,
      text: 'รวบรวม จำแนก นำเสนอ และวิเคราะห์ข้อมูลสถิติเบื้องต้นพร้อมทั้งวัดแนวโน้มเข้าสู่ส่วนกลางเพื่อการตัดสินใจและควบคุมคุณภาพ'
    }
  ],
  evaluationCriteria: [
    {
      category: 'การประเมินผลระหว่างภาคเรียน (Formative Assessment)',
      weight: 60,
      description: 'คะแนนการทำแบบฝึกหัด การทดสอบย่อย (Quiz/Pre-Post test) การเข้าห้องทดลองเสมือนจริง และการมีส่วนร่วมในกิจกรรม (30 คะแนน ด้านความรู้ K, 20 คะแนน ด้านทักษะ P, 10 คะแนน ด้านจิตพิสัย A)'
    },
    {
      category: 'การประเมินโครงงาน/งานมอบหมายเชิงวิชาชีพ (Authentic Task)',
      weight: 20,
      description: 'ใบงานการประยุกต์คณิตศาสตร์แก้ปัญหาจริงในแผนกช่างและสถานประกอบการ'
    },
    {
      category: 'การประเมินผลปลายภาคเรียน (Summative Assessment)',
      weight: 20,
      description: 'แบบทดสอบประมวลความรู้รวบยอดตามมาตรฐานสมรรถนะรายวิชา'
    }
  ],
  unitsMatrix: [
    {
      unitNumber: 1,
      unitTitle: 'สมการเชิงเส้นตัวแปรเดียว (Linear Equations in One Variable)',
      periods: 5,
      kScore: 4,
      pScore: 4,
      aScore: 2,
      totalScore: 10,
      targetVocationalFields: ['ช่างยนต์', 'ช่างไฟฟ้ากำลัง', 'ช่างก่อสร้าง', 'พาณิชยการ']
    },
    {
      unitNumber: 2,
      unitTitle: 'ระบบสมการเชิงเส้นสองตัวแปร (Systems of Linear Equations)',
      periods: 6,
      kScore: 5,
      pScore: 5,
      aScore: 2,
      totalScore: 12,
      targetVocationalFields: ['ช่างอิเล็กทรอนิกส์', 'ช่างกลโรงงาน', 'การบัญชี', 'การจัดการโลจิสติกส์']
    },
    {
      unitNumber: 3,
      unitTitle: 'อัตราส่วนและสัดส่วน (Ratios & Proportions)',
      periods: 5,
      kScore: 4,
      pScore: 4,
      aScore: 2,
      totalScore: 10,
      targetVocationalFields: ['ช่างโยธา/สำรวจ', 'ช่างเชื่อมโลหะ', 'อาหารและโภชนาการ', 'ศิลปกรรม']
    },
    {
      unitNumber: 4,
      unitTitle: 'การประยุกต์ของร้อยละและคณิตศาสตร์การเงิน (Percentages & Financial Applications)',
      periods: 5,
      kScore: 4,
      pScore: 4,
      aScore: 2,
      totalScore: 10,
      targetVocationalFields: ['การตลาด', 'การบัญชี', 'การจัดการทั่วไป', 'คอมพิวเตอร์ธุรกิจ']
    },
    {
      unitNumber: 5,
      unitTitle: 'การแปรผันในงานช่างและฟิสิกส์ประยุกต์ (Variations & Technical Applications)',
      periods: 5,
      kScore: 4,
      pScore: 4,
      aScore: 2,
      totalScore: 10,
      targetVocationalFields: ['ช่างยนต์', 'ช่างไฟฟ้า', 'ช่างกลเกษตร', 'เทคนิคอุตสาหกรรม']
    },
    {
      unitNumber: 6,
      unitTitle: 'สถิติเบื้องต้นและการนำเสนอข้อมูล (Basic Statistics & Data Representation)',
      periods: 5,
      kScore: 4,
      pScore: 4,
      aScore: 2,
      totalScore: 10,
      targetVocationalFields: ['การควบคุมคุณภาพ (QC)', 'การผลิต', 'เทคโนโลยีสารสนเทศ', 'การจัดการคลังสินค้า']
    },
    {
      unitNumber: 7,
      unitTitle: 'การวิเคราะห์ข้อมูลและค่ากลางทางสถิติ (Measures of Central Tendency)',
      periods: 5,
      kScore: 4,
      pScore: 4,
      aScore: 2,
      totalScore: 10,
      targetVocationalFields: ['การวิเคราะห์ข้อมูลอุตสาหกรรม', 'ประกันคุณภาพ (QA)', 'วิจัยสถาบัน', 'การเงิน']
    }
  ]
};
