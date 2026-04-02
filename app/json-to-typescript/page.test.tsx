// app/json-to-typescript/page.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mock ToolLayout
jest.mock('@/components/ToolLayout', () => {
  return function MockToolLayout({ children, title, description }: any) {
    return (
      <div data-testid="tool-layout">
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
    );
  };
});

// Mock react-syntax-highlighter - 过滤掉不应该传递给 DOM 的 props
jest.mock('react-syntax-highlighter', () => ({
  Prism: ({ children, language, style, customStyle, wrapLongLines, showLineNumbers, ...props }: any) => (
    <pre data-testid="syntax-highlighter" {...props}>
      {children}
    </pre>
  )
}));

jest.mock('react-syntax-highlighter/dist/esm/styles/prism', () => ({}));

// Mock 业务逻辑
jest.mock('./lib/logic', () => ({
  convertToTypeScript: jest.fn(),
  getExampleJSON: jest.fn(),
  prettifyJSON: jest.fn(),
  copyToClipboard: jest.fn(),
  validateJSON: jest.fn(),
}));

import JsonToTypescriptPage from './page';
import * as logic from './lib/logic';

// Mock 浏览器 API
Object.assign(global.navigator, {
  clipboard: {
    writeText: jest.fn()
  }
});

global.alert = jest.fn();

describe('JsonToTypescriptPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // 设置默认返回值
    (logic.convertToTypeScript as jest.Mock).mockReturnValue({
      success: true,
      code: 'export interface RootObject {\n  name: string;\n}'
    });
    
    (logic.getExampleJSON as jest.Mock).mockReturnValue('{"name": "John"}');
    
    (logic.prettifyJSON as jest.Mock).mockReturnValue({
      success: true,
      data: '{\n  "name": "John"\n}'
    });
    
    (logic.validateJSON as jest.Mock).mockReturnValue({ valid: true });
    
    (logic.copyToClipboard as jest.Mock).mockResolvedValue(true);
  });

  test('应该正确渲染页面', () => {
    render(<JsonToTypescriptPage />);
    expect(screen.getByText('JSON to TypeScript Converter')).toBeInTheDocument();
  });

  test('应该渲染所有按钮', () => {
    render(<JsonToTypescriptPage />);
    
    expect(screen.getByText('Convert to TypeScript')).toBeInTheDocument();
    expect(screen.getByText('Clear')).toBeInTheDocument();
    expect(screen.getByText('Copy Result')).toBeInTheDocument();
    expect(screen.getByText('Load Example')).toBeInTheDocument();
    expect(screen.getByText('Prettify JSON')).toBeInTheDocument();
    expect(screen.getByText('Validate JSON')).toBeInTheDocument();
  });

  test('应该在输入JSON后成功转换', async () => {
    render(<JsonToTypescriptPage />);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    const convertButton = screen.getByText('Convert to TypeScript');
    
    fireEvent.change(input, { target: { value: '{"name": "John"}' } });
    fireEvent.click(convertButton);
    
    await waitFor(() => {
      expect(logic.convertToTypeScript).toHaveBeenCalledWith(
        '{"name": "John"}',
        'RootObject',
        true
      );
    });
    
    // 使用 getAllByTestId 并检查内容
    const codeElements = screen.getAllByTestId('syntax-highlighter');
    expect(codeElements.length).toBeGreaterThan(0);
    expect(codeElements[0].textContent).toContain('export interface RootObject');
  });

  test('应该在输入无效JSON时显示错误', async () => {
    (logic.convertToTypeScript as jest.Mock).mockReturnValueOnce({
      success: false,
      error: 'Invalid JSON'
    });
    
    render(<JsonToTypescriptPage />);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    const convertButton = screen.getByText('Convert to TypeScript');
    
    fireEvent.change(input, { target: { value: 'invalid' } });
    fireEvent.click(convertButton);
    
    await waitFor(() => {
      const errorElements = screen.getAllByText(/Invalid JSON/);
      expect(errorElements.length).toBeGreaterThan(0);
    });
  });

  test('应该加载示例JSON', () => {
    render(<JsonToTypescriptPage />);
    
    const loadButton = screen.getByText('Load Example');
    fireEvent.click(loadButton);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    expect(input.value).toContain('{"name": "John"}');
  });

  test('应该清空输入和输出', async () => {
    render(<JsonToTypescriptPage />);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    const convertButton = screen.getByText('Convert to TypeScript');
    const clearButton = screen.getByText('Clear');
    
    fireEvent.change(input, { target: { value: '{"test": "data"}' } });
    fireEvent.click(convertButton);
    
    await waitFor(() => {
      const codeElements = screen.getAllByTestId('syntax-highlighter');
      expect(codeElements.length).toBeGreaterThan(0);
    });
    
    fireEvent.click(clearButton);
    
    expect(input.value).toBe('');
    // 检查输出区域显示占位文本
    expect(screen.getByText(/TypeScript interface will appear here/)).toBeInTheDocument();
  });

  test('应该复制生成的代码', async () => {
    render(<JsonToTypescriptPage />);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    const convertButton = screen.getByText('Convert to TypeScript');
    const copyButton = screen.getByText('Copy Result');
    
    fireEvent.change(input, { target: { value: '{"name": "John"}' } });
    fireEvent.click(convertButton);
    
    await waitFor(() => {
      expect(copyButton).not.toBeDisabled();
    });
    
    fireEvent.click(copyButton);
    
    await waitFor(() => {
      expect(logic.copyToClipboard).toHaveBeenCalled();
      expect(global.alert).toHaveBeenCalledWith('Copied to clipboard!');
    });
  });

  test('应该美化JSON', async () => {
    render(<JsonToTypescriptPage />);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    const prettifyButton = screen.getByText('Prettify JSON');
    
    fireEvent.change(input, { target: { value: '{"name":"John","age":30}' } });
    fireEvent.click(prettifyButton);
    
    await waitFor(() => {
      expect(logic.prettifyJSON).toHaveBeenCalledWith('{"name":"John","age":30}');
    });
  });

  test('应该验证JSON', async () => {
    render(<JsonToTypescriptPage />);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    const validateButton = screen.getByText('Validate JSON');
    
    fireEvent.change(input, { target: { value: '{"name": "John"}' } });
    fireEvent.click(validateButton);
    
    expect(logic.validateJSON).toHaveBeenCalledWith('{"name": "John"}');
    expect(global.alert).toHaveBeenCalledWith('✅ Valid JSON');
  });

  test('应该处理无效JSON的验证', async () => {
    (logic.validateJSON as jest.Mock).mockReturnValueOnce({
      valid: false,
      error: 'Invalid JSON'
    });
    
    render(<JsonToTypescriptPage />);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    const validateButton = screen.getByText('Validate JSON');
    
    fireEvent.change(input, { target: { value: 'invalid' } });
    fireEvent.click(validateButton);
    
    expect(global.alert).toHaveBeenCalledWith('❌ Invalid JSON');
  });

  test('应该处理空输入验证', async () => {
    render(<JsonToTypescriptPage />);
    
    const validateButton = screen.getByText('Validate JSON');
    fireEvent.click(validateButton);
    
    expect(global.alert).toHaveBeenCalledWith('❌ Input is empty');
  });

  test('应该处理复制失败的情况', async () => {
    (logic.copyToClipboard as jest.Mock).mockResolvedValueOnce(false);
    
    render(<JsonToTypescriptPage />);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    const convertButton = screen.getByText('Convert to TypeScript');
    const copyButton = screen.getByText('Copy Result');
    
    fireEvent.change(input, { target: { value: '{"name": "John"}' } });
    fireEvent.click(convertButton);
    
    await waitFor(() => {
      expect(copyButton).not.toBeDisabled();
    });
    
    fireEvent.click(copyButton);
    
    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith('Failed to copy');
    });
  });

  test('应该支持切换嵌套接口选项', async () => {
    render(<JsonToTypescriptPage />);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    const convertButton = screen.getByText('Convert to TypeScript');
    const nestedCheckbox = screen.getByRole('checkbox', { name: /Generate nested interfaces/ });
    
    fireEvent.change(input, { target: { value: '{"user": {"name": "John"}}' } });
    
    // 启用嵌套（默认已启用）
    expect(nestedCheckbox).toBeChecked();
    fireEvent.click(convertButton);
    
    await waitFor(() => {
      expect(logic.convertToTypeScript).toHaveBeenCalledWith(
        '{"user": {"name": "John"}}',
        'RootObject',
        true
      );
    });
    
    // 禁用嵌套
    fireEvent.click(nestedCheckbox);
    expect(nestedCheckbox).not.toBeChecked();
    fireEvent.click(convertButton);
    
    await waitFor(() => {
      expect(logic.convertToTypeScript).toHaveBeenCalledWith(
        '{"user": {"name": "John"}}',
        'RootObject',
        false
      );
    });
  });

  test('应该支持自定义接口名称', async () => {
    render(<JsonToTypescriptPage />);
    
    const input = screen.getByPlaceholderText(/Paste your JSON here/) as HTMLTextAreaElement;
    // 使用 placeholder 来找到接口名称输入框
    const interfaceNameInput = screen.getByPlaceholderText('e.g., User, Product, ApiResponse') as HTMLInputElement;
    const convertButton = screen.getByText('Convert to TypeScript');
    
    fireEvent.change(input, { target: { value: '{"name": "John"}' } });
    fireEvent.change(interfaceNameInput, { target: { value: 'CustomUser' } });
    fireEvent.click(convertButton);
    
    await waitFor(() => {
      expect(logic.convertToTypeScript).toHaveBeenCalledWith(
        '{"name": "John"}',
        'CustomUser',
        true
      );
    });
  });
});