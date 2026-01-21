import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Modal,
  Upload,
  Form,
  message,
  Popconfirm,
  Select,
  Tooltip,
  Space,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UploadOutlined,
  StopOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import imageCompression from "browser-image-compression";
import { PosterService } from "../../Admin/services/poster";

const { Option } = Select;

const compressOptions = { maxSizeMB: 2, maxWidthOrHeight: 1024 };
const isDataUrl = (val) =>
  typeof val === "string" && val.startsWith("data:image");
const normalizePosterSrc = (val) =>
  val ? (isDataUrl(val) ? val : `data:image/png;base64,${val}`) : null;

const buildUploadFileFromPoster = (src, fieldKey) =>
  src
    ? [
        {
          uid: `existing-${fieldKey}`,
          name: `${fieldKey}.png`,
          status: "done",
          url: normalizePosterSrc(src),
        },
      ]
    : [];

const PosterPage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);
  const [postersRecord, setPostersRecord] = useState(null);
  const [records, setRecords] = useState([]);
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [selectedPosters, setSelectedPosters] = useState([]);
  const [modalState, setModalState] = useState({
    visible: false,
    mode: "create",
  });
  const [form] = Form.useForm();
  const [fileLists, setFileLists] = useState({
    poster1: [],
    poster2: [],
    poster3: [],
    poster4: [],
    poster5: [],
    poster6: [],
  });
  const [preview, setPreview] = useState({
    visible: false,
    src: "",
    title: "",
  });
  const [fetchFields, setFetchFields] = useState([]);
  const [isSoftDeleted, setIsSoftDeleted] = useState(false);

  const posterFields = [
    "poster1",
    "poster2",
    "poster3",
    "poster4",
    "poster5",
    "poster6",
  ];

  const handleFileChange =
    (field) =>
    ({ fileList }) => {
      setFileLists((prev) => ({ ...prev, [field]: fileList }));
    };

  const clearPosterField = (field) => {
    setFileLists((prev) => ({ ...prev, [field]: [] }));
  };

  const beforeUploadValidate = (file) => {
    const isValidType = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/jpg",
    ].includes(file.type);
    if (!isValidType) {
      messageApi.error("Only JPG/PNG/WEBP files are allowed.");
      return Upload.LIST_IGNORE;
    }
    const isUnder2MB = file.size / 1024 / 1024 < 2;
    if (!isUnder2MB) {
      messageApi.error("File must be smaller than 2MB.");
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  /* ──────── Load posters ──────── */
  const loadPosters = useCallback(
    async (fields = []) => {
      setLoading(true);
      try {
        const params = fields?.length
          ? { fields: fields.join(","), includeDeleted: true }
          : { includeDeleted: true };

        const res = await PosterService.getPosterList(params);
        const data = res?.data?.data ?? res?.data ?? [];

        if (Array.isArray(data) && data.length > 0) {
          const currentRecord =
            data.find(
              (r) =>
                r.id === selectedRecordId ||
                r._id === selectedRecordId ||
                r.poster_id === selectedRecordId
            ) || data[0];

          setRecords(data);
          setPostersRecord(currentRecord);
          setSelectedRecordId(
            currentRecord?.id ||
              currentRecord?._id ||
              currentRecord?.poster_id ||
              null
          );

          const isDeleted =
            currentRecord?.isDeleted ||
            currentRecord?.deleted ||
            currentRecord?.deleted_at ||
            currentRecord?.status === "deleted";
          setIsSoftDeleted(!!isDeleted);

          if (
            currentRecord?.id ||
            currentRecord?._id ||
            currentRecord?.poster_id
          ) {
            localStorage.setItem(
              "poster_id",
              currentRecord?.id ||
                currentRecord?._id ||
                currentRecord?.poster_id
            );
          }
        } else {
          setRecords([]);
          setPostersRecord(null);
          setSelectedRecordId(null);
          setIsSoftDeleted(false);
        }
      } catch (err) {
        console.error("Load posters error:", err);
        messageApi.error("Failed to load posters.");
      } finally {
        setLoading(false);
      }
    },
    [messageApi, selectedRecordId]
  );

  useEffect(() => {
    loadPosters(fetchFields);
  }, [loadPosters, fetchFields]);

  /* ──────── Modals ──────── */
  const openCreateModal = () => {
    setModalState({ visible: true, mode: "create" });
    form.resetFields();
    setFileLists({
      poster1: [],
      poster2: [],
      poster3: [],
      poster4: [],
      poster5: [],
      poster6: [],
    });
  };

  const openEditModal = () => {
    if (!postersRecord) return messageApi.warning("No poster record to edit.");
    if (isSoftDeleted)
      return messageApi.warning(
        "This poster is soft deleted. Please restore before editing."
      );

    setModalState({ visible: true, mode: "edit" });
    const next = {};
    for (let i = 1; i <= 6; i++) {
      const key = `poster${i}`;
      next[key] = buildUploadFileFromPoster(postersRecord[key], key);
    }
    setFileLists(next);
    form.resetFields();
  };

  /* ──────── Create / Update ──────── */
  const submitModal = async () => {
    try {
      setLoading(true);
      const formData = new FormData();
      for (let i = 1; i <= 6; i++) {
        const key = `poster${i}`;
        const fileItem = fileLists[key]?.[0];
        if (fileItem?.originFileObj) {
          const compressed = await imageCompression(
            fileItem.originFileObj,
            compressOptions
          );
          formData.append(key, compressed, compressed.name);
        }
      }

      if (modalState.mode === "create") {
        await PosterService.createPoster(formData);
        messageApi.success("Posters created successfully!");
      } else {
        await PosterService.updatePoster(selectedRecordId, formData);
        messageApi.success("Posters updated successfully!");
      }

      setModalState({ visible: false, mode: "create" });
      await loadPosters(fetchFields);
    } catch (err) {
      console.error("Submit error:", err);
      messageApi.error(
        "Please remove the existing images before adding new ones."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ──────── Restore ──────── */
  const handleRestoreRecord = async () => {
    const storedId = localStorage.getItem("poster_id");
    if (!storedId && !selectedRecordId)
      return messageApi.warning("No poster ID available for restore.");

    try {
      setLoading(true);
      const restoreId = selectedRecordId || storedId;
      await PosterService.restorePoster(restoreId);
      messageApi.success("Poster restored successfully!");
      await loadPosters(fetchFields);
    } catch (err) {
      messageApi.error("Failed to restore poster.");
    } finally {
      setLoading(false);
    }
  };

  /* ──────── Soft Delete (whole record) ──────── */
  const handleSoftDeleteRecord = async () => {
    if (!selectedRecordId) return messageApi.warning("No record selected.");
    try {
      setLoading(true);
      await PosterService.softDeletePoster(selectedRecordId);
      messageApi.success("Poster soft-deleted!");
      await loadPosters(fetchFields);
    } catch (err) {
      messageApi.error("Failed to soft delete.");
    } finally {
      setLoading(false);
    }
  };

  /* ──────── SINGLE POSTER DELETE ──────── */
  const handleSingleDelete = async (fieldKey) => {
    if (!selectedRecordId) return;

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append(fieldKey, ""); // empty value = delete field

      await PosterService.updatePoster(selectedRecordId, formData);
      messageApi.success(`${fieldKey.toUpperCase()} deleted!`);
      await loadPosters(fetchFields);
    } catch (err) {
      console.error("Single delete failed:", err);
      messageApi.error(`Failed to delete ${fieldKey}.`);
    } finally {
      setLoading(false);
    }
  };

  /* ──────── HARD DELETE ENTIRE RECORD ──────── */
  const handleHardDeleteRecord = async () => {
    if (!selectedRecordId)
      return messageApi.warning("No record selected for hard delete.");

    try {
      setLoading(true);
      await PosterService.deletePoster(selectedRecordId);
      messageApi.success("Poster record hard-deleted permanently!");
      localStorage.removeItem("poster_id");
      await loadPosters(fetchFields);
    } catch (err) {
      console.error("Hard delete failed:", err);
      messageApi.error("Failed to hard-delete the poster.");
    } finally {
      setLoading(false);
    }
  };

  /* ──────── Reload ──────── */
  const handleReload = () => {
    loadPosters(fetchFields);
  };

  return (
    <>
      {contextHolder}
      <div className="bg-gray-100 p-4 min-h-screen">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          Poster Management
          {isSoftDeleted && (
            <span className="bg-red-100 text-red-600 text-sm px-2 py-1 rounded">
              Soft Deleted
            </span>
          )}
        </h2>

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <Select
            mode="multiple"
            allowClear
            className="w-full md:w-64"
            placeholder="Filter fields"
            value={fetchFields}
            onChange={(vals) => setFetchFields(vals)}
          >
            {posterFields.map((f) => (
              <Option key={f} value={f}>
                {f.toUpperCase()}
              </Option>
            ))}
          </Select>

          <Space wrap>
            <Button
              icon={<PlusOutlined />}
              onClick={openCreateModal}
              type="primary"
              className="w-full sm:w-auto !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Add Poster
            </Button>

            <Button
              icon={<EditOutlined />}
              onClick={openEditModal}
              disabled={!postersRecord || isSoftDeleted}
              className="w-full sm:w-auto !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Edit
            </Button>

            <Popconfirm
              title="Delete all this poster record?"
              description="Items will be removed"
              onConfirm={handleHardDeleteRecord}
              okText="Yes, Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
            >
              <Button
                icon={<DeleteOutlined />}
                disabled={!postersRecord || isSoftDeleted}
                className="w-full sm:w-auto !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
              >
                Delete All
              </Button>
            </Popconfirm>

            {isSoftDeleted && (
              <Button type="primary" onClick={handleRestoreRecord}>
                Restore
              </Button>
            )}
          </Space>
        </div>

        {/* Posters Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600"></div>
          </div>
        ) : !postersRecord ? (
          <div className="bg-white p-8 rounded-lg text-center shadow text-gray-500">
            No posters found.
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 ${
              isSoftDeleted ? "opacity-60 pointer-events-none" : ""
            }`}
          >
            {posterFields.map((key) => {
              const src = normalizePosterSrc(postersRecord?.[key]);
              return (
                <div
                  key={key}
                  className="bg-white rounded-lg shadow-lg overflow-hidden relative group transition-transform hover:scale-105"
                >
                  <div className="absolute top-3 right-3 z-10">
                    <Popconfirm
                      title={`Delete ${key.toUpperCase()}?`}
                      description="This will remove ONLY this poster."
                      onConfirm={() => handleSingleDelete(key)}
                      okText="Yes"
                      cancelText="No"
                    >
                      <input
                        type="checkbox"
                        className="w-5 h-5 text-red-600 rounded cursor-pointer border-2 border-red-600 "
                        disabled={isSoftDeleted || !src}
                      />
                    </Popconfirm>
                  </div>

                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold p-3 text-center">
                    {key.toUpperCase()}
                  </div>

                  <div className="p-4 bg-gray-50 flex justify-center items-center h-64 relative">
                    {src ? (
                      <img
                        src={src}
                        alt={key}
                        className="w-full h-full object-contain rounded-md cursor-zoom-in transition-transform hover:scale-105"
                        onClick={() =>
                          setPreview({
                            visible: true,
                            src,
                            title: key.toUpperCase(),
                          })
                        }
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-gray-400">
                        <UploadOutlined
                          style={{
                            fontSize: "32px",
                            color: "#5a43d6",
                            cursor: "pointer",
                            marginBottom: "8px",
                          }}
                          onClick={() => {
                            message.info(
                              `Upload option for ${key.toUpperCase()} coming soon!`
                            );
                            // Optionally open upload modal directly:
                            openEditModal();
                          }}
                        />
                        <span className="italic text-gray-400">
                          Upload {key.toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  {src && (
                    <div className="absolute bottom-3 left-3">
                      <Tooltip title="Preview">
                        <Button
                          size="small"
                          icon={<EyeOutlined />}
                          onClick={() =>
                            setPreview({
                              visible: true,
                              src,
                              title: key.toUpperCase(),
                            })
                          }
                        />
                      </Tooltip>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <Modal
        title={modalState.mode === "create" ? "Add Posters" : "Edit Posters"}
        open={modalState.visible}
        onCancel={() => setModalState({ visible: false, mode: "create" })}
        confirmLoading={loading}
        onOk={submitModal}
        okText={modalState.mode === "create" ? "Create" : "Update"}
        width={900}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          className="grid grid-cols-1 sm:grid-cols-2 gap-6 justify-items-center"
        >
          {posterFields.map((field) => (
            <Form.Item
              key={field}
              label={
                <span className="font-semibold">{field.toUpperCase()}</span>
              }
              className="w-full sm:w-4/5 text-center"
            >
              <div className="flex flex-col items-center justify-center border border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 hover:bg-gray-100 transition w-full">
                <Upload
                  listType="picture-card"
                  maxCount={1}
                  fileList={fileLists[field]}
                  beforeUpload={beforeUploadValidate}
                  onChange={handleFileChange(field)}
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  className="flex justify-center"
                >
                  {fileLists[field]?.length === 0 && (
                    <div className="flex flex-col items-center text-gray-500">
                      <UploadOutlined
                        style={{ fontSize: "22px", color: "#5a43d6" }}
                      />
                      <div style={{ marginTop: 8, fontSize: 13 }}>Upload</div>
                    </div>
                  )}
                </Upload>

                {modalState.mode === "edit" && fileLists[field]?.length > 0 && (
                  <Button
                    danger
                    size="small"
                    icon={<StopOutlined />}
                    onClick={() => clearPosterField(field)}
                    className="mt-2"
                  >
                    Remove
                  </Button>
                )}
              </div>
            </Form.Item>
          ))}
        </Form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={preview.visible}
        footer={null}
        title={preview.title}
        onCancel={() => setPreview({ visible: false, src: "", title: "" })}
        width={900}
      >
        {preview.src && (
          <img
            src={preview.src}
            alt={preview.title}
            className="w-full rounded-lg"
          />
        )}
      </Modal>
    </>
  );
};

export default PosterPage;
