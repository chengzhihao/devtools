// app/json-formatter/lib/json-utils.ts
/**
 * JSON 格式化工具函数
 */

export type FormatResult = {
  success: boolean;
  output?: string;
  error?: string;
};

/**
 * 格式化 JSON
 */
export function formatJSON(
  json: string, 
  isMinified: boolean = false
): FormatResult {
  if (!json.trim()) {
    return { 
      success: false, 
      error: 'Input is empty' 
    };
  }

  try {
    const parsed = JSON.parse(json);
    const formatted = isMinified
      ? JSON.stringify(parsed)
      : JSON.stringify(parsed, null, 2);
    return { 
      success: true, 
      output: formatted 
    };
  } catch (err) {
    return { 
      success: false, 
      error: err instanceof Error ? err.message : 'Invalid JSON' 
    };
  }
}

/**
 * 验证 JSON
 */
export function validateJSON(json: string): { valid: boolean; error?: string } {
  const result = formatJSON(json, true);
  return { 
    valid: result.success, 
    error: result.error 
  };
}

/**
 * 获取示例 JSON
 */
export function getExampleJSON(): string {
  const example = {
    name: 'JSON Formatter',
    version: '1.0.0',
    features: ['format', 'validate', 'minify'],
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
  } catch {
    return false;
  }
}