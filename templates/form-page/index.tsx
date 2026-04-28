import React from "react";
import {
  Layout,
  Breadcrumb,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Switch,
  Button,
  Card,
  Flex,
  Space,
  theme,
  message,
  Typography,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";

const { Content } = Layout;
const { TextArea } = Input;

/* ================================================================
 * @adux-template: form-page
 *
 * 来源: Ant Design 5.x Form 组件最佳实践
 * 适用: 新建/编辑表单页、配置页
 *
 * AI_SLOT 标记:
 *   AI_SLOT_CONFIG   — 页面元信息、FormValues、initialValues、LAYOUT、API
 *   AI_SLOT_FIELDS   — Form.Item 列表（在 Form 内）
 *
 * 禁止修改:
 *   - 布局骨架（Layout > Content > Breadcrumb > Flex > Card > Form）
 *   - Form 包裹方式（form、layout、labelCol、wrapperCol）
 *   - token 使用方式
 * ================================================================ */

/* ================== AI_SLOT_CONFIG ====================== */

// 页面元信息
const PAGE_TITLE = "新建数据";
const PAGE_TITLE_EDIT = "编辑数据";
const BREADCRUMB_ITEMS = [
  { title: "首页" },
  { title: "数据管理" },
  { title: "新建" },
];

// 表单值类型定义
interface FormValues {
  name: string;
  code: string;
  category: string;
  status: "active" | "inactive";
  description?: string;
  sort: number;
  enabled: boolean;
}

// 初始值
const initialValues: Partial<FormValues> = {
  status: "active",
  sort: 0,
  enabled: true,
};

// 布局常量
const LAYOUT = {
  formMaxWidth: 720,
};

// API 接口
const API_BASE = "/api/data";

async function submitForm(values: FormValues, editId?: string) {
  const url = editId ? `${API_BASE}/${editId}` : API_BASE;
  const method = editId ? "PUT" : "POST";
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  return res.json();
}

/* ================ AI_SLOT_CONFIG END ==================== */

interface FormPageProps {
  /** 编辑模式：传入记录 ID */
  editId?: string;
  /** 返回上一页 */
  onBack?: () => void;
}

export default function FormPage({ editId, onBack }: FormPageProps) {
  const { token } = theme.useToken();
  const [form] = Form.useForm<FormValues>();
  const [submitting, setSubmitting] = React.useState(false);

  // 编辑模式：加载初始数据
  React.useEffect(() => {
    if (editId) {
      // AI: 替换为实际的数据加载逻辑
      fetch(`${API_BASE}/${editId}`)
        .then((res) => res.json())
        .then((data) => form.setFieldsValue(data));
    }
  }, [editId, form]);

  const onFinish = async (values: FormValues) => {
    setSubmitting(true);
    try {
      await submitForm(values, editId);
      message.success(editId ? "更新成功" : "创建成功");
      onBack?.();
    } catch {
      message.error("操作失败");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Content
        style={{
          margin: token.marginLG,
          padding: token.paddingLG,
          background: token.colorBgContainer,
          borderRadius: token.borderRadiusLG,
        }}
      >
        {/* 面包屑 */}
        <Breadcrumb
          items={BREADCRUMB_ITEMS}
          style={{ marginBottom: token.marginLG }}
        />

        {/* 页面标题 */}
        <Flex
          align="center"
          gap={token.margin}
          style={{ marginBottom: token.marginLG }}
        >
          {onBack && (
            <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack} />
          )}
          <Typography.Title level={3} style={{ marginBottom: 0 }}>
            {editId ? PAGE_TITLE_EDIT : PAGE_TITLE}
          </Typography.Title>
        </Flex>

        {/* 表单卡片 */}
        <Card style={{ maxWidth: LAYOUT.formMaxWidth }}>
          <Form<FormValues>
            form={form}
            layout="horizontal"
            labelCol={{ span: 5 }}
            wrapperCol={{ span: 18 }}
            initialValues={initialValues}
            onFinish={onFinish}
            autoComplete="off"
          >
            {/* ================== AI_SLOT_FIELDS ====================== */}

            <Form.Item
              label="名称"
              name="name"
              rules={[
                { required: true, message: "请输入名称" },
                { max: 50, message: "名称不超过 50 个字符" },
              ]}
            >
              <Input placeholder="请输入名称" />
            </Form.Item>

            <Form.Item
              label="编码"
              name="code"
              rules={[
                { required: true, message: "请输入编码" },
                { pattern: /^[a-zA-Z0-9_-]+$/, message: "编码只允许字母、数字、下划线和短横线" },
              ]}
            >
              <Input placeholder="请输入编码" />
            </Form.Item>

            <Form.Item
              label="分类"
              name="category"
              rules={[{ required: true, message: "请选择分类" }]}
            >
              <Select
                placeholder="请选择分类"
                options={[
                  { label: "分类 A", value: "a" },
                  { label: "分类 B", value: "b" },
                  { label: "分类 C", value: "c" },
                ]}
              />
            </Form.Item>

            <Form.Item
              label="排序"
              name="sort"
              tooltip="数值越小越靠前"
            >
              <InputNumber min={0} max={999} style={{ width: "100%" }} />
            </Form.Item>

            <Form.Item
              label="描述"
              name="description"
            >
              <TextArea rows={3} placeholder="请输入描述（选填）" />
            </Form.Item>

            <Form.Item
              label="状态"
              name="status"
              rules={[{ required: true, message: "请选择状态" }]}
            >
              <Select
                options={[
                  { label: "启用", value: "active" },
                  { label: "停用", value: "inactive" },
                ]}
              />
            </Form.Item>

            <Form.Item
              label="启用"
              name="enabled"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            {/* ================ AI_SLOT_FIELDS END ==================== */}

            {/* 表单操作栏 */}
            <Form.Item wrapperCol={{ offset: 5 }}>
              <Space>
                <Button type="primary" htmlType="submit" loading={submitting}>
                  {editId ? "更新" : "创建"}
                </Button>
                {onBack && (
                  <Button onClick={onBack}>取消</Button>
                )}
              </Space>
            </Form.Item>
          </Form>
        </Card>
      </Content>
    </Layout>
  );
}
