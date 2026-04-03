// Input validation utilities using Zod-like approach
type ValidationRule = {
  type: "string" | "email" | "number" | "boolean" | "array" | "object";
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
};

type ValidationSchema = Record<string, ValidationRule>;

interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export class Validator {
  private validateField(
    fieldName: string,
    value: any,
    rule: ValidationRule
  ): string | null {
    // Check required
    if (rule.required && (value === undefined || value === null || value === "")) {
      return `${fieldName} is required`;
    }

    // If not required and empty, skip other validations
    if (!rule.required && (value === undefined || value === null || value === "")) {
      return null;
    }

    // Type validation
    switch (rule.type) {
      case "string":
        if (typeof value !== "string") {
          return `${fieldName} must be a string`;
        }
        if (rule.min && value.length < rule.min) {
          return `${fieldName} must be at least ${rule.min} characters`;
        }
        if (rule.max && value.length > rule.max) {
          return `${fieldName} must be at most ${rule.max} characters`;
        }
        if (rule.pattern && !rule.pattern.test(value)) {
          return `${fieldName} format is invalid`;
        }
        break;

      case "email":
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
          return `${fieldName} must be a valid email address`;
        }
        break;

      case "number":
        if (typeof value !== "number") {
          return `${fieldName} must be a number`;
        }
        if (rule.min !== undefined && value < rule.min) {
          return `${fieldName} must be at least ${rule.min}`;
        }
        if (rule.max !== undefined && value > rule.max) {
          return `${fieldName} must be at most ${rule.max}`;
        }
        break;

      case "boolean":
        if (typeof value !== "boolean") {
          return `${fieldName} must be a boolean`;
        }
        break;

      case "array":
        if (!Array.isArray(value)) {
          return `${fieldName} must be an array`;
        }
        if (rule.min !== undefined && value.length < rule.min) {
          return `${fieldName} must have at least ${rule.min} items`;
        }
        if (rule.max !== undefined && value.length > rule.max) {
          return `${fieldName} must have at most ${rule.max} items`;
        }
        break;
    }

    // Custom validation
    if (rule.custom) {
      const customResult = rule.custom(value);
      if (typeof customResult === "string") {
        return customResult;
      }
      if (!customResult) {
        return `${fieldName} validation failed`;
      }
    }

    return null;
  }

  validate(data: any, schema: ValidationSchema): ValidationResult {
    const errors: Record<string, string> = {};

    for (const [fieldName, rule] of Object.entries(schema)) {
      const error = this.validateField(fieldName, data[fieldName], rule);
      if (error) {
        errors[fieldName] = error;
      }
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  }
}

// Pre-defined validation schemas
export const schemas = {
  contact: {
    name: { type: "string" as const, required: true, min: 2, max: 100 },
    email: { type: "email" as const, required: true },
    phone: { type: "string" as const, required: false, pattern: /^[0-9+\-\s()]{10,20}$/ },
    company: { type: "string" as const, required: false, max: 100 },
    message: { type: "string" as const, required: true, min: 10, max: 2000 },
  },
  
  auth: {
    email: { type: "email" as const, required: true },
    password: { type: "string" as const, required: true, min: 8, max: 100 },
  },
  
  product: {
    title: { type: "string" as const, required: true, min: 3, max: 200 },
    description: { type: "string" as const, required: true, min: 10, max: 5000 },
    category: { type: "string" as const, required: true },
    price: { type: "number" as const, required: false, min: 0 },
    inStock: { type: "boolean" as const, required: false },
    images: { type: "array" as const, required: false, max: 10 },
  },
  
  blog: {
    title: { type: "string" as const, required: true, min: 5, max: 200 },
    slug: { type: "string" as const, required: true, pattern: /^[a-z0-9-]+$/ },
    content: { type: "string" as const, required: true, min: 50 },
    excerpt: { type: "string" as const, required: false, max: 500 },
    published: { type: "boolean" as const, required: false },
    tags: { type: "array" as const, required: false, max: 10 },
  },
  
  testimonial: {
    name: { type: "string" as const, required: true, min: 2, max: 100 },
    company: { type: "string" as const, required: false, max: 100 },
    position: { type: "string" as const, required: false, max: 100 },
    content: { type: "string" as const, required: true, min: 10, max: 1000 },
    rating: { type: "number" as const, required: true, min: 1, max: 5 },
    image: { type: "string" as const, required: false },
  },
};

// Sanitization utility
export function sanitizeHtml(input: string): string {
  return input
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

export function sanitizeObject(obj: Record<string, any>): Record<string, any> {
  const sanitized: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === "string") {
      sanitized[key] = sanitizeHtml(value);
    } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
}
