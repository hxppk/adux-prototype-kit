import React, { useEffect, useState } from "react";
import {
  Layout,
  Breadcrumb,
  Descriptions,
  Card,
  Button,
  Space,
  Flex,
  theme,
  Typography,
  Tag,
  Spin,
} from "antd";
import { ArrowLeftOutlined, EditOutlined } from "@ant-design/icons";

const { Content } = Layout;

/* ================================================================
 * @adux-template: detail-page
 *
 * 来源: Ant Design 5.x Descriptions 组件最佳实践
 * 适用: 单条数据详情展示、用户资料页、订单详情页
 *
 * AI_SLOT 标记:
 *   AI_SLOT_CONFIG — 页面元信息、DataType、API_BASE
 *   AI_SLOT_ITEMS  — Descriptions.Item 列表
 *
 * 禁止修改:
 *   - 布局骨架（Layout > Content > Breadcrumb > Flex > Card > Descriptions）
 *   - token 使用方式
 * ================================================================ */

/* ================== AI_SLOT_CONFIG ====================== */

const PAGE_TITLE = "数据详情";
const BREADCRUMB_ITEMS = [
  { title: "首页" },
  { title: "数据管理" },
  { title: "详情" },
];

// 数据类型定义
interface DataType {
  id: string;
  name: string;
  code: string;
  status: "active" | "inactive" | "pending";
  category: string;
  description?: string;
  sort: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

const API_BASE = "/api/data";

/* ================ AI_SLOT_CONFIG END ==================== */

interface DetailPageProps {
  /** 记录 ID */
  id: string;
  /** 返回上一页 */
  onBack?: () => void;
  /** 跳转编辑 */
  onEdit?: (id: string) => void;
}

export default function DetailPage({ id, onBack, onEdit }: DetailPageProps) {
  const { token } = theme.useToken();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DataType | null>(null);

  useEffect(() => {
    setLoading(true);
    // AI: 替换为实际的 API 调用
    fetch(`${API_BASE}/${id}`)
      .then((res) => res.json())
      .then((result) => {
        setData(result);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const statusMap: Record<string, { color: string; text: string }> = {
    active: { color: "success", text: "启用" },
    inactive: { color: "default", text: "停用" },
    pending: { color: "warning", text: "待审核" },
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

        {/* 页面标题 + 操作 */}
        <Flex
          justify="space-between"
          align="center"
          gap={token.margin}
          style={{ marginBottom: token.marginLG }}
        >
          <Flex align="center" gap={token.margin}>
            {onBack && (
              <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack} />
            )}
            <Typography.Title level={3} style={{ marginBottom: 0 }}>
              {PAGE_TITLE}
            </Typography.Title>
          </Flex>
          {onEdit && data && (
            <Button type="primary" icon={<EditOutlined />} onClick={() => onEdit(data.id)}>
              编辑
            </Button>
          )}
        </Flex>

        {/* 详情卡片 */}
        <Card>
          {loading ? (
            <div style={{ textAlign: "center", padding: token.paddingXXL }}>
              <Spin size="large" />
            </div>
          ) : data ? (
            <Descriptions
              bordered
              column={{ xs: 1, sm: 1, md: 2, lg: 2, xl: 3, xxl: 3 }}
            >
              {/* ================== AI_SLOT_ITEMS ======================= */}
              <Descriptions.Item label="ID">{data.id}</Descriptions.Item>
              <Descriptions.Item label="名称">{data.name}</Descriptions.Item>
              <Descriptions.Item label="编码">{data.code}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusMap[data.status]?.color}>
                  {statusMap[data.status]?.text ?? data.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="分类">{data.category}</Descriptions.Item>
              <Descriptions.Item label="排序">{data.sort}</Descriptions.Item>
              <Descriptions.Item label="描述" span={3}>
                {data.description ?? "—"}
              </Descriptions.Item>
              <Descriptions.Item label="创建人">{data.createdBy}</Descriptions.Item>
              <Descriptions.Item label="创建时间">{data.createdAt}</Descriptions.Item>
              <Descriptions.Item label="更新时间">{data.updatedAt}</Descriptions.Item>
              {/* ================ AI_SLOT_ITEMS END ====================== */}
            </Descriptions>
          ) : (
            <Typography.Text type="secondary">数据不存在</Typography.Text>
          )}
        </Card>
      </Content>
    </Layout>
  );
}
