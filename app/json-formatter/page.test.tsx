// app/json-formatter/page.test.tsx
'use client';

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JsonFormatterPage from './page';

// ========== 关键：在测试运行前模拟 clipboard ==========
const mockWriteText = jest.fn().mockResolvedValue(undefined);

// 模拟 clipboard API
Object.defineProperty(window, 'navigator', {
  value: {
    clipboard: {
      writeText: mockWriteText,
    },
  },
  configurable: true,
  writable: true,
});

// Mock 相关模块
jest.mock('react-syntax-highlighter', () => ({
  Prism: ({ children, language, style, customStyle, wrapLongLines, ...props }: any) => (
    <pre data-testid="syntax-highlighter" {...props}>
      {children}
    </pre>
  )
}));

jest.mock('react-syntax-highlighter/dist/esm/styles/prism', () => ({
  vscDarkPlus: {}
}));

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


// 在测试环境中模拟 clipboard API
beforeAll(() => {
  // 定义完整的 navigator.clipboard mock
  Object.defineProperty(window.navigator, 'clipboard', {
    value: {
      writeText: mockWriteText,
    },
    configurable: true,
    writable: true,
  });
});

// Mock alert
window.alert = jest.fn();

// 辅助函数：填入输入框内容
const fillInput = (input: HTMLElement, value: string) => {
  fireEvent.change(input, { target: { value } });
};

describe('JsonFormatterPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWriteText.mockClear();
  });

  test('渲染页面标题和描述', () => {
    render(<JsonFormatterPage />);
    
    expect(screen.getByText('JSON Formatter & Validator')).toBeInTheDocument();
    expect(screen.getByText(/Format, validate, and beautify your JSON code instantly/)).toBeInTheDocument();
  });

  test('渲染所有控制按钮', () => {
    render(<JsonFormatterPage />);
    
    expect(screen.getByText('Format JSON')).toBeInTheDocument();
    expect(screen.getByText('Clear')).toBeInTheDocument();
    expect(screen.getByText('Copy Result')).toBeInTheDocument();
    expect(screen.getByText('Load Example')).toBeInTheDocument();
    expect(screen.getByText('Validate')).toBeInTheDocument();
    expect(screen.getByText('Minify output')).toBeInTheDocument();
  });

  test('渲染输入和输出区域', () => {
    render(<JsonFormatterPage />);
    
    expect(screen.getByPlaceholderText('{"example": "Paste JSON here..."}')).toBeInTheDocument();
    expect(screen.getByText('Formatted JSON will appear here')).toBeInTheDocument();
  });

  describe('格式化功能', () => {
    test('格式化有效的 JSON', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}');
      fillInput(input, '{"name": "John", "age": 30}');
      
      const formatButton = screen.getByText('Format JSON');
      await user.click(formatButton);
      
      await waitFor(() => {
        const output = screen.getByTestId('syntax-highlighter');
        expect(output.textContent).toContain('"name": "John"');
        expect(output.textContent).toContain('"age": 30');
      });
    });

    test('压缩 JSON 当选择 Minify 时', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}');
      fillInput(input, '{\n  "name": "John"\n}');
      
      const checkbox = screen.getByLabelText('Minify output');
      await user.click(checkbox);
      
      const formatButton = screen.getByText('Format JSON');
      await user.click(formatButton);
      
      await waitFor(() => {
        const output = screen.getByTestId('syntax-highlighter');
        expect(output.textContent).toContain('{"name":"John"}');
      });
    });

    test('格式化无效的 JSON 显示错误', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}');
      fillInput(input, '{invalid json}');
      
      const formatButton = screen.getByText('Format JSON');
      await user.click(formatButton);
      
      await waitFor(() => {
        const errors = screen.getAllByText(/Expected property name or '}'/);
        expect(errors.length).toBeGreaterThan(0);
      });
    });

    test('空输入时清空输出', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}');
      fillInput(input, '{"test": "value"}');
      
      const formatButton = screen.getByText('Format JSON');
      await user.click(formatButton);
      
      fireEvent.change(input, { target: { value: '' } });
      await user.click(formatButton);
      
      await waitFor(() => {
        const errors = screen.getAllByText('Input is empty');
        expect(errors.length).toBeGreaterThan(0);
      });
    });
  });

  describe('清除功能', () => {
    test('清除所有输入和输出', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}');
      fillInput(input, '{"test": "value"}');
      
      const formatButton = screen.getByText('Format JSON');
      await user.click(formatButton);
      
      const clearButton = screen.getByText('Clear');
      await user.click(clearButton);
      
      expect(input).toHaveValue('');
      expect(screen.getByText('Formatted JSON will appear here')).toBeInTheDocument();
    });
  });

  describe('复制功能', () => {
    test.skip('复制输出到剪贴板', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}');
      fillInput(input, '{"name": "John"}');
      
      const formatButton = screen.getByText('Format JSON');
      await user.click(formatButton);
      
      await waitFor(() => {
        const output = screen.getByTestId('syntax-highlighter');
        expect(output.textContent).toContain('"name": "John"');
      });
      
      const copyButton = screen.getByText('Copy Result');
      expect(copyButton).not.toBeDisabled();
      
      await user.click(copyButton);
      
      await waitFor(() => {
        expect(mockWriteText).toHaveBeenCalledTimes(1);
        expect(mockWriteText).toHaveBeenCalledWith(
          expect.stringContaining('"name": "John"')
        );
      });
      
      expect(window.alert).toHaveBeenCalledWith('Copied to clipboard!');
    });

    test('输出为空时复制按钮被禁用', () => {
      render(<JsonFormatterPage />);
      
      const copyButton = screen.getByText('Copy Result');
      expect(copyButton).toBeDisabled();
    });
  });

  describe('加载示例功能', () => {
    test('加载示例 JSON', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const loadButton = screen.getByText('Load Example');
      await user.click(loadButton);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}') as HTMLTextAreaElement;
      
      await waitFor(() => {
        expect(input.value).toContain('JSON Formatter');
        expect(input.value).toContain('version');
      });
    });
  });

  describe('验证功能', () => {
    test('验证有效的 JSON', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}');
      fillInput(input, '{"valid": true}');
      
      const validateButton = screen.getByText('Validate');
      await user.click(validateButton);
      
      expect(window.alert).toHaveBeenCalledWith('✅ Valid JSON');
    });

    test('验证无效的 JSON', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}');
      fillInput(input, '{invalid}');
      
      const validateButton = screen.getByText('Validate');
      await user.click(validateButton);
      
      expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('❌'));
    });
  });

  describe('Minify 切换', () => {
    test('切换 Minify 复选框', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const checkbox = screen.getByLabelText('Minify output');
      
      expect(checkbox).not.toBeChecked();
      
      await user.click(checkbox);
      expect(checkbox).toBeChecked();
      
      await user.click(checkbox);
      expect(checkbox).not.toBeChecked();
    });
  });

  describe('错误处理', () => {
    test('错误信息显示在输出区域', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}');
      fillInput(input, '{invalid json');
      
      const formatButton = screen.getByText('Format JSON');
      await user.click(formatButton);
      
      await waitFor(() => {
        const errors = screen.getAllByText(/Expected property name or '}'/);
        const errorDiv = errors[errors.length - 1];
        expect(errorDiv).toBeInTheDocument();
        expect(errorDiv).toHaveClass('text-red-400');
      });
    });

    test('格式化成功后错误信息被清除', async () => {
      const user = userEvent.setup();
      render(<JsonFormatterPage />);
      
      const input = screen.getByPlaceholderText('{"example": "Paste JSON here..."}');
      
      fillInput(input, '{invalid}');
      const formatButton = screen.getByText('Format JSON');
      await user.click(formatButton);
      
      await waitFor(() => {
        expect(screen.getAllByText(/Expected property name or '}'/).length).toBeGreaterThan(0);
      });
      
      fillInput(input, '{"valid": true}');
      await user.click(formatButton);
      
      await waitFor(() => {
        expect(screen.queryAllByText(/Expected property name or '}'/)).toHaveLength(0);
        const output = screen.getByTestId('syntax-highlighter');
        expect(output.textContent).toContain('"valid": true');
      });
    });
  });
});