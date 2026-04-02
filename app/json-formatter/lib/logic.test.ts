import { formatJSON, validateJSON, getExampleJSON } from './logic';

describe('JSON utils', () => {
  describe('formatJSON', () => {
    test('格式化有效 JSON', () => {
      const result = formatJSON('{"name": "John"}');
      expect(result.success).toBe(true);
      expect(result.output).toContain('"name": "John"');
    });
    
    test('压缩 JSON', () => {
      const result = formatJSON('{"name": "John"}', true);
      expect(result.success).toBe(true);
      expect(result.output).toBe('{"name":"John"}');
    });
    
    test('处理无效 JSON', () => {
      const result = formatJSON('{invalid}');
      expect(result.success).toBe(false);
      expect(result.error).toContain('JSON');
    });
    
    test('处理空输入', () => {
      const result = formatJSON('');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Input is empty');
    });
  });
  
  describe('validateJSON', () => {
    test('验证有效 JSON', () => {
      const result = validateJSON('{"test": true}');
      expect(result.valid).toBe(true);
    });
    
    test('验证无效 JSON', () => {
      const result = validateJSON('{invalid}');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
  
  describe('getExampleJSON', () => {
    test('返回示例 JSON', () => {
      const example = getExampleJSON();
      expect(() => JSON.parse(example)).not.toThrow();
      expect(JSON.parse(example)).toHaveProperty('name', 'JSON Formatter');
    });
  });
});