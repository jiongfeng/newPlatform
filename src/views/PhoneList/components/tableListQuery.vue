<template>
  <div class="app-container"
       style="padding-top:0px">
    <div>
      <!--操作按钮-->
      <vxe-toolbar>
        <template v-slot:buttons>
          <div style="display: inline-block; font-size: 12px; margin-right: 10px">
            <span>手机号码 </span>
            <el-input placeholder="请输入内容"
                      v-model="phone"
                      size="mini"
                      @input="custtext('phone')"
                      :maxlength="11"
                      clearable
                      style="width: 150px">
            </el-input>
          </div>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="search()">
            搜索
          </el-button>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-plus"
                     @click="addInfo">
            新增
          </el-button>
        </template>
      </vxe-toolbar>
      <!-- 表格本体 -->
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 @current-change="selectChangeEvent"
                 ref="xTable1"
                 row-id="uid"
                 :column-config="{ resizable: true }"
                 :export-config="{}"
                 :tooltip-config="{ theme: 'light' }"
                 :sort-config="{
          defaultSort: { field: 'lasttime', order: 'desc' },
          trigger: 'cell',
        }"
                 empty-text="暂无数据"
                 max-height="450px"
                 :data="tableData"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == '#'">
            <span title="移除"
                  style="cursor: pointer">
              <i class="el-icon-close"
                 style="color: red"
                 @click="deleteItem(row)"></i>
            </span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'state'">
            <span v-if="row.state == '0'"
                  style="color: #67c23a">启用</span>
            <span v-else-if="row.state == '1'"
                  style="color: #f56c6c">停用</span>
            <span v-else-if="row.state == '2'"
                  style="color: #f56c6c">异常</span>
          </template>
        </vxe-table-column>
      </vxe-table>

      <!-- 表格分页器 -->
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange"></vxe-pager>
    </div>

    <phonelistquery-add-dialog ref="phonelistqueryAddDialog"
                               :visible.sync="dialogVisible"
                               >
    </phonelistquery-add-dialog>
  </div>
</template>

<script>
// 页面借鉴语音平台phonenumquery
import {
  phonelistPhoneinfo,
  phonelistDelinfo,
} from "@/api/PhoneList/phlstinfo.js";
import phonelistqueryAddDialog from "@/views/PhoneList/components/phonelistqueryAddDialog.vue";
import { deepClone, paging } from "@/utils";

export default {
  name: "tableListQuery",
  components: { phonelistqueryAddDialog },
  props: [""],
  computed: {},
  data () {
    return {
      // 表格相关
      tablePage: {
        currentPage: 1,
        pageSize: 10, // 一页显示几条
      },
      totalResult: 0,
      allTableData: [],
      tableData: [],
      selectData: [],
      tableColumnList: [
        // { type: "checkbox", width: 35 },
        { field: "phone", title: "手机号码" },
        { field: "lstname", title: "名单" },
        // {field: "state", title: "状态", width: 60},
        // {field: "remark", title: "备注"},
        // {field: "lasttime", title: "最后更新时间", sortable: true},
        { field: "#", title: "操作", width: 120, align: "center" },
      ],
      loading: false,

      dialogId: "",
      dialogVisible: false,

      phone: "",
      flag: false,
    };
  },
  methods: {
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = [row];
    },
    // 新增
    addInfo () {
      this.dialogVisible = true;
    },

    // 移除
    deleteItem (row) {
      this.$confirm("确认要移除吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(async () => {
        const formData = new FormData();
        formData.append("phone", row.phone);
        formData.append("lstcode", row.lstcode);
        const res = await phonelistDelinfo(formData);
        if (res.rspcode === "00000") {
          if (res.succnum == 1) {
            this.$message.success("删除成功");
            this.getData("sousuo");
          } else {
            this.$message.error("删除失败，请重试");
          }
        }
      });
    },

    // 搜索逻辑
    search () {
      let reg_tel =
        /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/g;
      if (this.phone == "") {
        this.$message.error("手机号不能为空");
      } else if (!reg_tel.test(this.phone)) {
        this.$message.error("请输入正确的手机号");
      } else {
        this.getData("sousuo");
      }
    },

    // 输入框校验
    custtext (text) {
      // this[text] = this[text].replace(/\D/g, "");
    },

    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 获取手机号表格数据
    async getData (flag) {
      this.loading = true;

      // 拼查询条件
      let params = {};
      if (flag == "sousuo") {
        this.tablePage.currentPage = 1;
        this.tablePage.pageSize = 10;
      }

      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      params.phone = this.phone;

      await phonelistPhoneinfo(params)
        .then(async (res) => {
          if (res.rspcode == "00000") {
            this.allTableData = deepClone(res.data);
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.totalResult = parseInt(res.totalnum);

            this.selectData = [];
            await this.$refs.xTable1.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
  },
};
</script>

<style scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
</style>
