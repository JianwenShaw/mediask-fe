import {
    UserRole,
    Gender,
    ApptStatus,
    TimePeriod,
    RecordStatus,
    PrescriptionType,
    PrescriptionStatus,
    ScheduleStatus
} from '../constants';

// 基础实体
export interface BaseEntity {
    id: string; // 雪花ID通常转为字符串给前端，避免精度丢失
    createdAt: string;
    updatedAt: string;
    deletedAt?: string;
}

// 用户
export interface User extends BaseEntity {
    username: string;
    phone: string;
    userType: UserRole;
    realName?: string;
    gender: Gender;
    birthDate?: string;
    avatarUrl?: string;
}

// 医院
export interface Hospital extends BaseEntity {
    hospitalName: string;
    hospitalCode: string;
    hospitalLevel: string; // 三甲/二甲
    address?: string;
    contactPhone?: string;
    status: number; // 1正常 0停用
}

// 科室
export interface Department extends BaseEntity {
    hospitalId: string;
    deptCode: string;
    deptName: string;
    deptIntro?: string;
    displayOrder: number;
    status: number;
}

// 医生
export interface Doctor extends BaseEntity {
    userId: string;
    deptId: string;
    doctorCode: string;
    title: string; // 主任医师/副主任
    specialty?: string[]; // JSON数组 -> string[]
    introduction?: string;
    consultationFee: number;
    status: number; // 1在职 0离职

    // 关联字段 (通常在 VO 中)
    user?: User;
    department?: Department;
}

// 医生排班
export interface DoctorSchedule extends BaseEntity {
    doctorId: string;
    doctorName?: string; // 关联查询时填充
    scheduleDate: string; // YYYY-MM-DD
    timePeriod: TimePeriod;
    timePeriodDesc?: string;
    totalSlots: number;
    availableSlots: number;
    status: ScheduleStatus;
    statusCode?: number;
    statusDesc?: string;
    slotDurationMinutes?: number;

    // 关联字段
    doctor?: Doctor;
}

// 可预约时段
export interface AvailableSlot {
    slotId: string;
    scheduleId: string;
    time: string; // HH:mm
    available: boolean;
}

// 预约
export interface Appointment extends BaseEntity {
    apptNo: string;
    patientId: string;
    patientName?: string; // 关联查询时填充
    doctorId: string;
    doctorName?: string; // 关联查询时填充
    departmentId?: string;
    departmentName?: string;
    scheduleId: string;
    apptDate: string;
    timePeriod: TimePeriod;
    timePeriodDesc?: string;
    apptTime?: string; // HH:mm
    apptStatus: ApptStatus;
    statusCode?: number;
    statusDesc?: string;
    chiefComplaint?: string; // AI生成的主诉
    apptFee: number;
    paidAt?: string;
    visitedAt?: string;
    payDeadline?: string; // 支付截止时间

    // 关联字段
    patient?: User;
    doctor?: Doctor;
    schedule?: DoctorSchedule;
}

// 病历
export interface MedicalRecord extends BaseEntity {
    recordNo: string;
    patientId: string;
    doctorId: string;
    apptId: string;
    chiefComplaint?: string;
    presentIllness?: string;
    pastHistory?: string;
    physicalExam?: string;
    diagnosis?: string[]; // JSON -> string[]
    treatmentPlan?: string;
    recordStatus: RecordStatus;
    version: number;
}

// 药品
export interface Drug extends BaseEntity {
    drugCode: string;
    drugName: string;
    tradeName?: string;
    spec?: string;
    unit?: string;
    price: number;
    contraindication?: string; // JSON
    interaction?: string; // JSON
    status: number;
}

// 处方
export interface Prescription extends BaseEntity {
    prescriptionNo: string;
    recordId: string;
    patientId: string;
    doctorId: string;
    prescriptionType: PrescriptionType;
    totalAmount: number;
    status: PrescriptionStatus;

    items?: PrescriptionItem[];
}

// 处方明细
export interface PrescriptionItem extends BaseEntity {
    prescriptionId: string;
    drugId: string;
    drugName: string;
    spec?: string;
    quantity: number;
    unit?: string;
    usage?: string;
    frequency?: string;
    unitPrice: number;
    subtotal: number;
}

// AI 会话
export interface AiConversation extends BaseEntity {
    conversationId: string;
    userId: string;
    sceneType: string; // triage/consultation
    summary?: string;
    status: number; // 1进行中 2已结束
    startedAt: string;
    endedAt?: string;
}

// AI 消息
export interface AiMessage extends BaseEntity {
    conversationId: string;
    role: 'user' | 'assistant' | 'system'; // 1,2,3 映射
    content: string;
    context?: any; // JSON
    tokensUsed?: number;
}
