// app/json-to-typescript/lib/logic.ts

/**
 * 生成 TypeScript 接口的核心函数（简化版）
 */
function getTypeString(value: any): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) {
    if (value.length === 0) return 'any[]';
    return `${getTypeString(value[0])}[]`;
  }
  switch (typeof value) {
    case 'string': return 'string';
    case 'number': return 'number';
    case 'boolean': return 'boolean';
    case 'object': {
      const props = Object.entries(value).map(([key, val]) => {
        const optional = val === undefined || val === null ? '?' : '';
        return `  ${key}${optional}: ${getTypeString(val)};`;
      }).join('\n');
      return `{\n${props}\n}`;
    }
    default: return 'any';
  }
}

/**
 * 生成 TypeScript 接口（基础版本）
 */
export function generateBasicInterface(json: any, interfaceName: string = 'RootObject'): string {
  const interfaceBody = Object.entries(json).map(([key, value]) => {
    return `  ${key}: ${getTypeString(value)};`;
  }).join('\n');
  return `export interface ${interfaceName} {\n${interfaceBody}\n}`;
}

/**
 * 生成 TypeScript 接口（增强版，支持嵌套接口）
 */
export function generateEnhancedInterfaces(json: any, interfaceName: string = 'RootObject'): string {
  const interfaces: string[] = [];
  let interfaceCount = 0;
  
  const getTypeStringWithNested = (value: any, parentKey: string = '', isArrayElement: boolean = false): string => {
    if (value === null) return 'null';
    if (Array.isArray(value)) {
      if (value.length === 0) return 'any[]';
      // 数组元素类型，不添加 "Element" 后缀
      const elementType = getTypeStringWithNested(value[0], parentKey, true);
      return `${elementType}[]`;
    }
    switch (typeof value) {
      case 'string': return 'string';
      case 'number': return 'number';
      case 'boolean': return 'boolean';
      case 'object': {
        interfaceCount++;
        // 生成接口名：如果是数组元素，直接用父键名；否则加数字后缀
        let nestedInterfaceName: string;
        if (isArrayElement) {
          // 数组元素：直接用父键名（首字母大写）
          nestedInterfaceName = parentKey.charAt(0).toUpperCase() + parentKey.slice(1);
        } else {
          // 普通嵌套对象：父键名 + 数字
          nestedInterfaceName = `${parentKey.charAt(0).toUpperCase() + parentKey.slice(1)}${interfaceCount}`;
        }
        
        const nestedProps = Object.entries(value).map(([key, val]) => {
          const optional = val === undefined || val === null ? '?' : '';
          return `  ${key}${optional}: ${getTypeStringWithNested(val, key, false)};`;
        }).join('\n');
        
        const nestedInterface = `export interface ${nestedInterfaceName} {\n${nestedProps}\n}`;
        interfaces.push(nestedInterface);
        return nestedInterfaceName;
      }
      default: return 'any';
    }
  };

  const interfaceBody = Object.entries(json).map(([key, value]) => {
    return `  ${key}: ${getTypeStringWithNested(value, key, false)};`;
  }).join('\n');

  const mainInterface = `export interface ${interfaceName} {\n${interfaceBody}\n}`;
  return [mainInterface, ...interfaces].join('\n\n');
}

/**
 * 验证 JSON 字符串是否合法
 */
export function validateJSON(jsonString: string): { valid: boolean; error?: string } {
  if (!jsonString.trim()) {
    return { valid: false, error: 'Input is empty' };
  }
  
  try {
    JSON.parse(jsonString);
    return { valid: true };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Invalid JSON';
    return { valid: false, error: errorMsg };
  }
}

/**
 * 格式化/美化 JSON
 */
export function prettifyJSON(jsonString: string): { success: boolean; data?: string; error?: string } {
  const validation = validateJSON(jsonString);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }
  
  try {
    const parsed = JSON.parse(jsonString);
    const prettified = JSON.stringify(parsed, null, 2);
    return { success: true, data: prettified };
  } catch (err) {
    return { success: false, error: 'Failed to prettify JSON' };
  }
}

/**
 * 转换 JSON 到 TypeScript 接口
 */
export function convertToTypeScript(
  jsonString: string,
  interfaceName: string = 'RootObject',
  enableNested: boolean = true
): { success: boolean; code?: string; error?: string } {
  const validation = validateJSON(jsonString);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }
  
  try {
    const parsed = JSON.parse(jsonString);
    const code = enableNested 
      ? generateEnhancedInterfaces(parsed, interfaceName)
      : generateBasicInterface(parsed, interfaceName);
    return { success: true, code };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to generate TypeScript interfaces';
    return { success: false, error: errorMsg };
  }
}

/**
 * 获取示例 JSON
 */
export function getExampleJSON(): string {
  const example = {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    isActive: true,
    age: 30,
    tags: ["user", "premium"],
    address: {
      street: "123 Main St",
      city: "New York",
      country: "USA",
      coordinates: {
        lat: 40.7128,
        lng: -74.0060
      }
    },
    orders: [
      { id: 1, total: 99.99, items: [{ name: "Product A", quantity: 2, price: 29.99 }] },
      { id: 2, total: 149.99, items: [{ name: "Product B", quantity: 1, price: 99.99 }] }
    ]
  };
  return JSON.stringify(example, null, 2);
}

/**
 * 复制到剪贴板
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}