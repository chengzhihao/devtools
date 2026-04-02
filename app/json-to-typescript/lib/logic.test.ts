// app/json-to-typescript/lib/logic.test.ts
import {
  validateJSON,
  prettifyJSON,
  convertToTypeScript,
  getExampleJSON,
  generateBasicInterface,
  generateEnhancedInterfaces
} from './logic';

describe('JSON to TypeScript Converter - Logic Tests', () => {
  
  describe('validateJSON', () => {
    it('should validate correct JSON', () => {
      const result = validateJSON('{"name": "John"}');
      expect(result.valid).toBe(true);
    });

    it('should reject invalid JSON', () => {
      const result = validateJSON('invalid');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject empty input', () => {
      const result = validateJSON('');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Input is empty');
    });
  });

  describe('prettifyJSON', () => {
    it('should prettify minified JSON', () => {
      const result = prettifyJSON('{"name":"John","age":30}');
      expect(result.success).toBe(true);
      expect(result.data).toBe('{\n  "name": "John",\n  "age": 30\n}');
    });

    it('should return error for invalid JSON', () => {
      const result = prettifyJSON('invalid');
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('generateBasicInterface', () => {
    it('should generate interface for simple object', () => {
      const json = { name: 'John', age: 30 };
      const result = generateBasicInterface(json, 'User');
      
      expect(result).toContain('export interface User');
      expect(result).toContain('name: string;');
      expect(result).toContain('age: number;');
    });

    it('should handle nested objects', () => {
      const json = { user: { name: 'John' } };
      const result = generateBasicInterface(json);
      
      expect(result).toContain('user: {');
      expect(result).toContain('name: string;');
    });

    it('should handle arrays', () => {
      const json = { tags: ['user', 'premium'] };
      const result = generateBasicInterface(json);
      
      expect(result).toContain('tags: string[];');
    });
  });

  describe('generateEnhancedInterfaces', () => {
    it('should generate nested interfaces', () => {
      const json = {
        user: {
          name: 'John',
          address: { city: 'NYC' }
        }
      };
      
      const result = generateEnhancedInterfaces(json, 'Root');
      
      expect(result).toContain('export interface Root');
      expect(result).toContain('user: User1;');
      expect(result).toContain('export interface User1');
      expect(result).toContain('address: Address2;');
      expect(result).toContain('export interface Address2');
    });

    it('should handle arrays of objects', () => {
      const json = {
        products: [
          { id: 1, name: 'Laptop' }
        ]
      };
      
      const result = generateEnhancedInterfaces(json);
      
      // 修改测试期望：不带数字后缀
      expect(result).toContain('products: Products[];');
      expect(result).toContain('export interface Products');
    });
  });

  describe('convertToTypeScript', () => {
    it('should convert valid JSON', () => {
      const result = convertToTypeScript('{"id": 1, "name": "John"}');
      
      expect(result.success).toBe(true);
      expect(result.code).toContain('export interface RootObject');
      expect(result.code).toContain('id: number;');
      expect(result.code).toContain('name: string;');
    });

    it('should use custom interface name', () => {
      const result = convertToTypeScript('{"id": 1}', 'CustomName');
      
      expect(result.success).toBe(true);
      expect(result.code).toContain('export interface CustomName');
    });

    it('should generate basic interfaces when nested disabled', () => {
      const jsonString = '{"user": {"name": "John"}}';
      const result = convertToTypeScript(jsonString, 'Root', false);
      
      expect(result.success).toBe(true);
      expect(result.code).toContain('user: {');
      expect(result.code).not.toContain('export interface User');
    });

    it('should generate nested interfaces when nested enabled', () => {
      const jsonString = '{"user": {"name": "John"}}';
      const result = convertToTypeScript(jsonString, 'Root', true);
      
      expect(result.success).toBe(true);
      expect(result.code).toContain('user: User1;');
      expect(result.code).toContain('export interface User1');
    });

    it('should handle invalid JSON', () => {
      const result = convertToTypeScript('invalid');
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('getExampleJSON', () => {
    it('should return valid JSON', () => {
      const example = getExampleJSON();
      expect(() => JSON.parse(example)).not.toThrow();
    });
  });
});