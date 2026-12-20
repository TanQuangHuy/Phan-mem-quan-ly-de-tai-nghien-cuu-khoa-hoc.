package vn.edu.ute.datn.modules.project.entity;

public enum ProjectStatus {
    DRAFT("Bản nháp"),
    PROPOSED("Đã đề xuất"),
    SCREENED("Đã sơ duyệt"),
    LIST_APPROVED("Đã duyệt danh mục"),
    PRELIMINARY_SUBMITTED("Đã nộp thuyết minh"),
    SELECTION_APPROVED("Đã duyệt tuyển chọn"),
    CONTRACT_SIGNED("Đã ký hợp đồng"),
    IN_PROGRESS("Đang thực hiện"),
    MODIFICATION_REQUESTED("Yêu cầu điều chỉnh"),
    ACCEPTANCE_REQUESTED("Yêu cầu nghiệm thu"),
    EVALUATED("Đã đánh giá"),
    REVISION_REQUIRED("Yêu cầu chỉnh sửa"),
    LIQUIDATED("Đã thanh lý"),
    COMPLETED("Hoàn thành"),
    REJECTED("Bị từ chối"),
    CANCELLATION_REQUESTED("Yêu cầu hủy"),
    LIQUIDATED_EARLY("Thanh lý trước hạn");

    private final String dbValue;

    ProjectStatus(String dbValue) {
        this.dbValue = dbValue;
    }

    public String getDbValue() {
        return dbValue;
    }

    public static ProjectStatus fromDbValue(String value) {
        if (value == null) {
            return null;
        }
        for (ProjectStatus status : values()) {
            if (status.dbValue.equals(value) || status.name().equals(value)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Unknown ProjectStatus dbValue: " + value);
    }
}
