<template>
  <div class="app-container">
    <div>
      <el-form id="searchform" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="手机号码：">
              <el-input
                v-model="formModel.phone"
                size="mini"
                style="width: 80%"
                placeholder="请输入手机号"
              >
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="源运营商：">
              <el-select
                v-model="formModel.fromtele"
                size="mini"
                :filterable="true"
                :clearable="true"
                placeholder="请选择"
                style="width: 80%"
              >
                <el-option
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                  v-for="item in showModel.fromTeleList"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="目的运营商：">
              <el-select
                v-model="formModel.totele"
                size="mini"
                :filterable="true"
                :clearable="true"
                placeholder="请选择"
                style="width: 80%"
              >
                <el-option
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                  v-for="item in showModel.toTeleList"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20" style="margin-top: 4px">
          <el-col :span="8">
            <el-form-item label="省份：" v-if="showModel.advanceSearchFlag">
              <el-select
                v-model="formModel.province"
                size="mini"
                style="width: 80%"
                :filterable="true"
                :clearable="true"
                placeholder="请选择"
              >
                <el-option
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                  v-for="item in showModel.provinceOptions"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态：" v-if="showModel.advanceSearchFlag">
              <el-select
                v-model="formModel.state"
                size="mini"
                :filterable="true"
                :clearable="true"
                placeholder="请选择"
                style="width: 80%"
              >
                <el-option
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                  v-for="item in showModel.states"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!--操作按钮-->
      <vxe-toolbar
        :custom="{ immediate: true }"
        ref="xToolbar"
        :refresh="{ query: getDataFirstPage }"
      >
        <template v-slot:buttons>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-search"
            @click="getData('0')"
          >
            搜索
          </el-button>
          <el-button
            size="mini"
            :icon="toggleAdvanceIcon"
            @click="toggleAdvanceSearch"
          >
            展开
          </el-button>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-plus"
            @click="increase"
          >
            新增
          </el-button>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-edit"
            @click="getdetail"
          >
            修改
          </el-button>

          <el-button
            type="danger"
            size="mini"
            icon="fa fa-trash-o"
            :disabled="delDisable"
            @click="delInfo"
          >
            删除
          </el-button>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-cloud-upload"
            @click="showDialog"
          >
            导入
          </el-button>
        </template>
      </vxe-toolbar>

      <!-- 表格本体 -->
      <vxe-table
        highlight-hover-row
        size="small"
        border
        row-key
        show-overflow
        stripe
        round
        auto-resize
        ref="xTable"
        row-id="phone"
        :export-config="{}"
        :tooltip-config="{ theme: 'light' }"
        empty-text="暂无数据"
        @checkbox-change="selectChangeEvent"
        @checkbox-all="selectChangeEvent"
        @cell-dblclick="cellDBLClickEvent"
        :data="tableData"
        v-loading="loading"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          v-bind="column"
        >
          <template v-slot="{ row }" v-if="column.field == 'fromtele'">
            <span v-if="row.fromtele == '1'">移动</span>
            <span v-if="row.fromtele == '2'">联通</span>
            <span v-if="row.fromtele == '3'">电信</span>
            <span v-if="row.fromtele == '0'" style="color: #f56c6c">未知</span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'totele'">
            <span v-if="row.totele == '1'">移动</span>
            <span v-else-if="row.totele == '2'">联通</span>
            <span v-else-if="row.totele == '3'">电信</span>
            <span v-else>{{ row.totele }}</span>
            <!-- <span>{{ row.totele }}</span> -->
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'state'">
            <span v-if="row.state == '0'" style="color: #1ab394">正常</span>
            <span v-if="row.state == '1'" style="color: #ed5666">停用</span>
            <span v-if="row.state == '2'" style="color: #ed5666">删除</span>
          </template>
        </vxe-table-column>
      </vxe-table>

      <!-- 表格分页器 -->
      <vxe-pager
        v-show="totalResult > 0"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="totalResult"
        :layouts="['Sizes', 'Total']"
        @page-change="handlePageChange"
        style="float: left"
      ></vxe-pager>
      <vxe-pager
        v-show="totalResult > 0"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      ></vxe-pager>
    </div>

    <phtrs-dialog
      ref="phtrsDialog"
      @get-data="getDataFirstPage"
      :id="dialogId"
      :visible.sync="dialogVisible"
      :type="this.type"
    ></phtrs-dialog>
    <phoneUpload-dialog
      ref="phoneUploadDialog"
      @get-data="getDataFirstPage"
      :visible.sync="uploadModel.dialogFormVisible"
    ></phoneUpload-dialog>
  </div>
</template>

<script>
import phtrsDialog from "@/views/SMSother/components/phtrsDialog";
import phoneUploadDialog from "@/views/PhoneList/components/phoneUploadDialog";
import { phtrsgetlst, phtrsDel } from "@/api/phtrs";
import { getProvinceLst } from "@/api/basicSetting";
import { paramsToFormData } from "@/utils/tools";
import store from "@/store";
import { deepClone, paging } from "@/utils";

export default {
  name: "phtrs",
  components: { phtrsDialog, phoneUploadDialog },
  computed: {
    // 更多条件的图标
    toggleAdvanceIcon() {
      if (this.showModel.advanceSearchFlag) {
        return "fa fa-chevron-circle-up";
      } else {
        return "fa fa-chevron-circle-down";
      }
    },
    // 删除按钮是否不能使用
    delDisable() {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
  },
  data() {
    var that = this;
    return {
      tablePage: {
        currentPage: 1,
        pageSize: 10, // 一页显示几条
      },
      totalResult: 0, // 表格总条数
      selectData: [], // 被选择的数组
      tableData: [],
      allTableData: [],
      loading: false,
      tableColumnList: [
        { type: "checkbox", width: 35 },
        { field: "phone", title: "手机号码" },
        { field: "fromtele", title: "源运营商" },
        { field: "totele", title: "目的运营商" },
        {
          field: "province",
          title: "省份",
          formatter: function (value, row, index) {
            for (let i = 0; i < that.showModel.provinceOptions.length; i++) {
              if (that.showModel.provinceOptions[i].value === value.cellValue) {
                return that.showModel.provinceOptions[i].label;
              }
            }
            return value.cellValue;
          },
        },
        { field: "state", title: "状态" },
        {
          field: "lasttime",
          title: "最后更新日期",
        },
        { field: "remark", title: "备注" },
      ],
      formModel: {
        phone: "",
        totele: "",
        fromtele: "",
        province: "",
        state: "",
      },
      showModel: {
        //搜索条件中的运营商选项固定为三网 add by hbj at 20200527
        fromTeleList: [
          { value: "0", label: "未知" },
          { value: "1", label: "移动" },
          { value: "2", label: "联通" },
          { value: "3", label: "电信" },
        ],
        toTeleList: [
          { value: "1", label: "移动" },
          { value: "2", label: "联通" },
          { value: "3", label: "电信" },
        ],
        provinceOptions: [],
        advarceIconClass: "fa fa-chevron-circle-down",
        advanceSearchFlag: false,
        states: [
          { value: "0", label: "正常" },
          { value: "1", label: "停用" },
        ],
      },
      uploadModel: {
        // add by zzw 20190514
        province: "",
        filename: "",
        tilterow: "1", // 默认值修改 edit by czd 2020/5/13
        loading: false,
        dialogFormVisible: false,
      },
      upExcel: {
        token: store.getters.token,
      },
      dialogId: "",
      dialogVisible: false,
      type: "",
    };
  },

  async mounted() {
    await this.getProvince();
    await this.getData();
  },

  methods: {
    // 更多条件操作
    toggleAdvanceSearch() {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
    },

    // 显示导入框
    showDialog() {
      this.uploadModel.dialogFormVisible = true;
    },

    // 获取省份列表
    async getProvince() {
      let data = new FormData();
      const province = await getProvinceLst(data);
      for (let i = 0; i < province.data.length; i++) {
        this.showModel.provinceOptions.push({
          value: province.data[i].code,
          label: province.data[i].name,
        });
      }
    },

    // 表格单选事件
    selectChangeEvent() {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
    },

    // 回到第一页搜索
    async getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },

    // 获取表格数据
    async getData(flag) {
      this.loading = true;
      if (flag == "0") {
        // 搜索条件改变 重置页码
        this.tablePage.currentPage = 1;
      }
      // 拼查询条件
      let params = {};
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      // if (this.formModel.phone) {
      //   params.phone = this.formModel.phone;
      // }

      if (this.formModel.phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.phone)) {
          // 使用 test() 方法判断手机号是否符合正则表达式
          params.phone = this.formModel.phone;
        } else {
          this.$message.error("请输入正确的手机号！");
          this.loading = false;
          return false;
        }
      }
      if (this.formModel.fromtele) {
        params.fromtele = this.formModel.fromtele;
      }
      if (this.formModel.totele) {
        params.totele = this.formModel.totele;
      }
      if (this.formModel.province) {
        params.province = this.formModel.province;
      }
      if (this.formModel.state) {
        params.state = this.formModel.state;
      }

      await phtrsgetlst(params)
        .then(async (res) => {
          if (res.rspcode === "00000") {
            this.allTableData = deepClone(res.data);
            this.allTableData.sort((a, b) => {
              return b.lasttime.localeCompare(a.lasttime);
            });
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.totalResult = parseInt(res.totalnum);

            this.selectData = [];
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    //新增
    increase() {
      this.dialogId = "0";
      this.dialogVisible = true;
      this.type = "add";
    },
    // 双击弹窗
    cellDBLClickEvent({ row }) {
      this.dialogId = row.phone;
      this.dialogVisible = true;
      this.type = "update";
    },
    getdetail() {
      if (this.selectData.length !== 1) {
        this.$message.error("请选择表格中的一行数据");
      } else {
        this.dialogId = this.selectData[0].phone;
        this.dialogVisible = true;
        this.type = "update";
      }
    },
    // 批量删除
    delInfo() {
      if (this.selectData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let ids = "";
      for (let i = 0; i < this.selectData.length; i++) {
        ids += this.selectData[i].phone + ",";
      }
      // 去除首尾的逗号
      ids = ids.replace(/^,*|,*$/g, "");
      this.$confirm(
        "确认要删除这" + this.selectData.length + "条记录吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          const res = await phtrsDel(
            paramsToFormData({ phones: ids, state: "2" })
          );
          if (res.rspcode === "00000") {
            this.$message.success("删除成功!");
            this.getData();
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    //导入
  },
};
</script>

<style scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
/deep/ .el-input.is-disabled .el-input__inner {
  color: #000000;
}

/deep/ .el-textarea.is-disabled .el-textarea__inner {
  background-color: #f5f7fa;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

/* 控制搜索条件选框 */
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}

.el-form-item {
  margin-bottom: 2px;
}
</style>
