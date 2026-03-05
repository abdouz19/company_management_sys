/**
 * Validates password strength based on the spec:
 * - Minimum 8 characters
 * - At least 1 uppercase letter
 * - At least 1 number
 */
export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (password.length < 8) {
        errors.push('Minimum 8 characters');
    }

    if (!/[A-Z]/.test(password)) {
        errors.push('At least 1 uppercase letter');
    }

    if (!/[0-9]/.test(password)) {
        errors.push('At least 1 number');
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
};
