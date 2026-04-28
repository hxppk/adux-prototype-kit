import React, { useState, useEffect } from "react";
import {
  Layout,
  Breadcrumb,
  Table,
  Button,
  Space,
  Flex,
  theme,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Tag,
  Card,
  Typography,
  Popconfirm,
  message,
} from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import type { TableColumnsType, TableProps } from "antd";
import type { Dayjs } from "dayjs";

const { Content } = Layout;
const { RangePicker } = DatePicker;

/* ================================================================
 * @adux-template: list-page
 *
 * 来源: Ant Design 5.x + Ant Design Pro 页面结构提炼
 * 适用: 后台 CRUD 列表页、数据管理页、搜索结果页
 *
 * AI_SLOT 标记（AI 只修改这些标记范围内的内容）:
 *   AI_SLOT_CONFIG  — 页面元信息、DataType、LAYOUT 常量、API_BASE
 *   AI_SLOT_API     — fetchData / handleDelete 实现
 *   AI_SLOT_COLUMNS — Table columns 配置（在 ListPage 组件内）
 *   AI_SLOT_SEARCH  — SearchForm 字段和逻辑
 *
 * 禁止修改:
 *   - 布局骨架（Layout > Content > Breadcrumb > Flex > SearchForm > Table）
 *   - token 使用方式（theme.useToken()）
 * ================================================================ */

/* ================== AI_SLOT_CONFIG ====================== */

// 页面元信息
const PAGE_TITLE = "数据列表";
const PAGE_DESCRIPTION = "管理和查看所有数据记录";
const BREADCRUMB_ITEMS = [
  { title: "首页" },
  { title: "数据管理" },
  { title: "列表" },
];

// 数据类型定义
interface DataType {
  id: string;
  name: string;
  status: "active" | "inactive" | "pending";
  category: string;
  createdAt: string;
  updatedAt: string;
}

// 布局常量
const LAYOUT = {
  searchInputWidth: 240,
  selectWidth: 160,
  searchFormMaxWidth: "100%",
};

// API 基础路径
const API_BASE = "/api/data";

/* ================ AI_SLOT_CONFIG END ==================== */

export default function ListPage() {
  const { token } = theme.useToken();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DataType[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchParams, setSearchParams] = useState<Record<string, any>>({});

  // 加载数据（接受可选的覆盖参数，避免闭包陈旧问题）
  const load = async (
    overridePage?: number,
    overridePageSize?: number,
    overrideSearch?: Record<string, any>
  ) => {
    setLoading(true);
    try {
      const p = overridePage ?? page;
      const ps = overridePageSize ?? pageSize;
      const s = overrideSearch ?? searchParams;
      const result = await fetchData({ ...s, page: p, pageSize: ps });
      setData(result.data ?? []);
      setTotal(result.total ?? 0);
    } finally {
      setLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    load();
  }, []);

  /* ================== AI_SLOT_API ======================= */

  // 数据获取
  const fetchData = async (params: Record<string, any>) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}?${query}`);
    return res.json();
  };

  // 删除操作
  const handleDelete = async (id: string) => {
    await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    message.success("删除成功");
    load();
  };

  /* ================ AI_SLOT_API END ===================== */

  /* ================== AI_SLOT_COLUMNS =================== */

  // 表格列配置
  const columns: TableColumnsType<DataType> = [
    {
      title: "名称",
      dataIndex: "name",
      key: "name",
      width: 200,
      ellipsis: true,
      sorter: true,
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 100,
      filters: [
        { text: "启用", value: "active" },
        { text: "停用", value: "inactive" },
        { text: "待审核", value: "pending" },
      ],
      render: (status: DataType["status"]) => {
        const colorMap: Record<DataType["status"], string> = {
          active: "success",
          inactive: "default",
          pending: "warning",
        };
        const textMap: Record<DataType["status"], string> = {
          active: "启用",
          inactive: "停用",
          pending: "待审核",
        };
        return <Tag color={colorMap[status]}>{textMap[status]}</Tag>;
      },
    },
    {
      title: "分类",
      dataIndex: "category",
      key: "category",
      width: 120,
    },
    {
      title: "创建时间",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      sorter: true,
    },
    {
      title: "操作",
      key: "action",
      width: 160,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />}>
            编辑
          </Button>
          <Popconfirm
            title="确定删除？"
            okText="确定"
            cancelText="取消"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  /* ================ AI_SLOT_COLUMNS END ================== */

  // 表格变化
  const onTableChange: TableProps<DataType>["onChange"] = (
    newPagination,
    filters,
    sorter
  ) => {
    const nextPage = newPagination.current ?? 1;
    const nextPageSize = newPagination.pageSize ?? 20;
    setPage(nextPage);
    setPageSize(nextPageSize);
    // AI: 如需服务端排序/筛选，在此处理
    load(nextPage, nextPageSize);
  };

  // 搜索
  const onSearch = (values: Record<string, any>) => {
    const nextParams = { ...values };
    setSearchParams(nextParams);
    setPage(1);
    load(1, undefined, nextParams);
  };

  // 刷新
  const onRefresh = () => load();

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

        {/* 页面标题 + 操作栏 */}
        <Flex
          justify="space-between"
          align="center"
          style={{ marginBottom: token.marginLG }}
        >
          <div>
            <Typography.Title level={3} style={{ marginBottom: token.marginXXS }}>
              {PAGE_TITLE}
            </Typography.Title>
            <Typography.Text type="secondary">
              {PAGE_DESCRIPTION}
            </Typography.Text>
          </div>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={onRefresh}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />}>
              新建
            </Button>
          </Space>
        </Flex>

        {/* 搜索区 */}
        <SearchForm onSearch={onSearch} />

        {/* 表格 */}
        <Table<DataType>
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (t) => `共 ${t} 条`,
          }}
          onChange={onTableChange}
          scroll={{ x: "max-content" }}
        />
      </Content>
    </Layout>
  );
}

/* ================== AI_SLOT_SEARCH ====================== */

interface SearchFormProps {
  onSearch: (values: Record<string, any>) => void;
}

function SearchForm({ onSearch }: SearchFormProps) {
  const { token } = theme.useToken();
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<string | undefined>();
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);

  const handleSearch = () => {
    const params: Record<string, any> = {};
    if (keyword) params.keyword = keyword;
    if (status) params.status = status;
    if (dateRange) {
      params.startDate = dateRange[0].format("YYYY-MM-DD");
      params.endDate = dateRange[1].format("YYYY-MM-DD");
    }
    onSearch(params);
  };

  const handleReset = () => {
    setKeyword("");
    setStatus(undefined);
    setDateRange(null);
    onSearch({});
  };

  return (
    <Card
      style={{ marginBottom: token.marginLG }}
      styles={{ body: { padding: token.paddingLG } }}
    >
      <Space size="middle" wrap>
        <Input.Search
          placeholder="搜索名称"
          allowClear
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onSearch={handleSearch}
          style={{ width: LAYOUT.searchInputWidth }}
        />
        <Select
          placeholder="状态筛选"
          allowClear
          value={status}
          onChange={setStatus}
          style={{ width: LAYOUT.selectWidth }}
          options={[
            { label: "启用", value: "active" },
            { label: "停用", value: "inactive" },
            { label: "待审核", value: "pending" },
          ]}
        />
        <RangePicker value={dateRange} onChange={setDateRange} />
        <Space>
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={handleReset}>重置</Button>
        </Space>
      </Space>
    </Card>
  );
}

/* ================ AI_SLOT_SEARCH END ==================== */
