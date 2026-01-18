// 用户类型枚举
export enum UserRole {
    PATIENT = 'PATIENT',
    DOCTOR = 'DOCTOR',
    ADMIN = 'ADMIN',
}

// 预约状态枚举
export enum ApptStatus {
    UNPAID = 'UNPAID',       // 待支付
    BOOKED = 'BOOKED',       // 已预约
    VISITED = 'VISITED',     // 已就诊
    CANCELLED = 'CANCELLED', // 已取消
    NO_SHOW = 'NO_SHOW',     // 爽约
}

// 性别枚举
export enum Gender {
    UNKNOWN = 'UNKNOWN',
    MALE = 'MALE',
    FEMALE = 'FEMALE',
}

// 时段枚举
export enum TimePeriod {
    MORNING = 'MORNING',
    AFTERNOON = 'AFTERNOON',
    NIGHT = 'NIGHT',
}

// 病历状态
export enum RecordStatus {
    DRAFT = 'DRAFT',
    SUBMITTED = 'SUBMITTED',
    ARCHIVED = 'ARCHIVED',
}

// 处方类型
export enum PrescriptionType {
    WESTERN = 'WESTERN', // 西药
    CHINESE = 'CHINESE', // 中药
    CHECKUP = 'CHECKUP', // 检查
}

// 处方状态
export enum PrescriptionStatus {
    UNPAID = 'UNPAID',
    PAID = 'PAID',
    DISPENSED = 'DISPENSED', // 已发药
}

// 排班状态
export enum ScheduleStatus {
    CLOSED = 0, // 停诊
    OPEN = 1, // 开放
    FULL = 2, // 约满
    EXPIRED = 3, // 过期
}
