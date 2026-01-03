/**
 * 格式化日期时间
 * @param date Date 对象或时间戳
 * @param locale 语言环境，默认 'zh-CN'
 * @returns 格式化后的字符串 (yyyy/MM/dd HH:mm:ss)
 */
export const formatDateTime = (date: Date | number | string, locale: string = 'zh-CN'): string => {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';

    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    }).format(d);
};

/**
 * 格式化日期
 * @param date Date 对象或时间戳
 * @returns 格式化后的字符串 (yyyy/MM/dd)
 */
export const formatDate = (date: Date | number | string, locale: string = 'zh-CN'): string => {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';

    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(d);
};

/**
 * 验证手机号 (中国大陆)
 * @param phone 手机号
 */
export const isValidPhone = (phone: string): boolean => {
    return /^1[3-9]\d{9}$/.test(phone);
};

/**
 * 验证身份证号 (简单验证位数)
 * @param idCard 身份证号
 */
export const isValidIdCard = (idCard: string): boolean => {
    return /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(idCard);
};

export * from './fp';
