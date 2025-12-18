<template>
  <el-dialog title="通讯录名单"
             :visible="visible"
             @close="close"
             top="15vh"
             :close-on-click-modal="false"
             width="70%">
    <el-form :model="searchform"
             size="mini"
             id="searchform"
             label-width="70px"
             label-position="right">
      <el-row>
        <el-col :span="8">
          <el-form-item label="手机号码:"
                        prop="phone">
            <el-input v-model="searchform.phone"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="中文姓名:"
                        prop="usrnm">
            <el-input v-model="searchform.usrnm"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="运营商:"
                        prop="teletp">
            <el-select v-model="searchform.teletp"
                       filterable
                       clearable
                       style="width: 80%">
              <el-option size="small"
                         v-for="item in teletpOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row style="margin-top: 10px">
        <el-col>
          <span>所属用户名：</span>
          <span style="color: red; margin-right: 10px">{{ customer }}</span>
          <span>机构代理商：</span>
          <span style="color: red; margin-right: 10px">{{ grpuserName }}</span>
          <span>通讯录简称：</span>
          <span style="color: red">{{ abbreviation }}</span>
        </el-col>
      </el-row>
    </el-form>
    <vxe-toolbar :custom="{ immediate: true }"
                 export
                 ref="xToolbar"
                 :refresh="{ query: getDataFirstPage }">
      <template v-slot:buttons>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-search"
                   @click="getDataFirstPage">
          搜索
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-plus"
                   @click="addUser">
          新增
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-edit"
                   @click="detail">
          详情
        </el-button>
        <el-button type="danger"
                   size="mini"
                   icon="fa fa-trash-o"
                   :disabled="delDisable"
                   :title="delTitle"
                   @click="del">
          删除
        </el-button>
      </template>
    </vxe-toolbar>
    <div>
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="addlstinfoTable"
                 max-height="450px"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent"
                 :column-config="{ resizable: true }"
                 :export-config="{}"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 :data="tableData"
                 @cell-dblclick="cellDBLClickEvent"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          :formatter="column.field === 'status' ? statusFormatter : null"
                          v-bind="column">
          <!-- 表格中需要塞入dom的列 -->
          <template v-slot="{ row }"
                    v-if="column.field == 'status'">
            <el-tooltip effect="light"
                        :content="row.status == 0 ? '点击停用' : '点击启用'"
                        placement="right">
              <button @click.stop="() => {}"
                      style="background-color: transparent; border: transparent">
                <el-switch type="primary"
                           v-model="row.status"
                           active-value="0"
                           inactive-value="1"
                           active-color="#13ce66"
                           inactive-color="#909399"
                           @change="batchStartOrStop(row)">
                </el-switch>
              </button>
            </el-tooltip>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'teletp'">
            <span v-if="row.teletp == 0">全网</span>
            <span v-else-if="row.teletp == 1">移动</span>
            <span v-else-if="row.teletp == 2">联通</span>
            <span v-else-if="row.teletp == 3">电信</span>
            <span v-else-if="row.teletp == 4">虚拟运营商</span>
            <span v-else>物联网</span>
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
      <addresslist-dialog ref="addresslistDialog"
                          @get-data="getDataFirstPage"
                          :id="dialogId"
                          :grpid="grpid"
                          :visible.sync="visible1"
                          :type="this.type"></addresslist-dialog>
    </div>
    <template #footer>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

  <script>
import addresslistDialog from "@/views/PhoneList/components/addresslistDialog";
import { getAddrList, del, updAddrStat } from "@/api/PhoneList/addresslist";

export default {
  name: "addresslist",
  components: { addresslistDialog },
  props: {
    // 弹框的id
    id: {
      type: String,
      default () {
        return "0";
      },
    },
    grpuserName: {
      type: String,
      default () {
        return "0";
      },
    },
    abbreviation: {
      type: String,
      default () {
        return "0";
      },
    },
    customer: {
      type: String,
      default () {
        return "0";
      },
    },
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  computed: {
    // 删除按钮是否不能使用
    delDisable () {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 删除按钮的title
    delTitle () {
      let data = this.selectData;
      if (data.length == 0) {
        return "请选择一条数据！";
      }
      return "删除选中的数据";
    },
  },

  data () {
    let that = this;
    return {
      // 查询条件
      searchform: {
        phone: "",
        teletp: "",
        usrnm: "",
      },
      // 表格相关
      tableData: [],
      selectData: [],
      loading: false,
      tableColumnList: [
        { type: "checkbox", width: 35 },
        { field: "phone", title: "手机号码", "min-width": 90 },
        {
          field: "teletp",
          title: "运营商类型",
          "min-width": 90,
        },
        { field: "usrnm", title: "中文姓名" },
        {
          field: "status",
          title: "状态",
          width: "100px",
          type: "html",
          align: "center",
        },
        {
          field: "remark",
          title: "备注",
          "min-width": 110,
        },
      ],
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },

      dialogId: "",
      visible1: false,
      grpid: "",
      grpvisible: false,
      type: "",

      showModel: {
        entpList: [],
      },

      teletpOptions: [
        // { value: "0", label: "未知" },
        { value: "1", label: "移动" },
        { value: "2", label: "联通" },
        { value: "3", label: "电信" },
        // { value: "4", label: "虚拟运营商" },
        // { value: "5", label: "物联网" },
      ],
      entpnoOptions: [],
    };
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.searchform = {
          ...this.searchform,
          phone: "",
          teletp: "",
          usrnm: "",
        },
          await this.getData();
      }
    },
  },
  async mounted () { },
  methods: {
    //当vxe-table组件导出时状态没翻译 add by zhy 20231107
    statusFormatter ({ cellValue }) {
      if (cellValue == 0) {
        return '启用';
      } else {
        return '停用';
      }
    },
    // 获取列表
    async getData () {
      this.loading = true;

      let params = {};
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      if (this.searchform.phone) params.phone = this.searchform.phone;
      if (this.searchform.teletp) params.teletp = this.searchform.teletp;
      if (this.searchform.usrnm) params.usrnm = this.searchform.usrnm;
      params.grpid = this.id;
      await getAddrList(params)
        .then(async (res) => {
          if (res.rspcode == "00000") {
            this.tableData = res.data;
            // this.tableData.sort((a, b) => {
            //   return b.lasttime.localeCompare(a.lasttime);
            // });
            this.totalResult = parseInt(res.totalnum);
            this.selectData = [];
            this.$refs.addlstinfoTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 回到第一页获取列表
    async getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },

    // 启用|停用
    async batchStartOrStop (row) {
      let mode = "";
      let id = "";
      id = row.id;
      mode = row.status;

      const formData = new FormData();
      formData.append("id", id);
      formData.append("mode", mode);
      const res = await updAddrStat(formData);
      if (res.rspcode === "00000") {
        if (mode == 0) {
          this.$message.success("启用成功！");
        } else {
          this.$message.success("停用成功！");
        }
      } else {
        row.status = row.status == 0 ? "1" : "0";
      }
    },
    // 新增弹窗
    addUser () {
      this.dialogId = "0";
      this.grpid = this.id;
      this.visible1 = true;
      this.type = "add";
    },
    // 双击弹窗
    cellDBLClickEvent ({ row }) {
      this.dialogId = row.id;
      this.visible1 = true;
      this.type = "update";
    },
    //删除
    del () {
      if (this.selectData.length !== 1) {
        this.$message.error('请选择表格中的一行数据')
      } else {
        const data = this.selectData;
        const id = data[0].id;
        this.$confirm("确认要删除这一条记录吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(async () => {
            const formData = new FormData();
            formData.append("id", id);
            formData.append("mode", 2);
            const res = await del(formData);
            if (res.rspcode === "00000") {
              this.$message.success("删除成功!");
              this.getDataFirstPage();
            }
          })
          .catch(() => {
            this.$message.info("已取消删除");
          });
      }
    },
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //详情 add by zhy 20230711
    detail () {
      if (this.selectData.length == 1) {
        this.dialogId = this.selectData[0].id;
        this.visible1 = true;
        this.type = "update";
      } else {
        this.$message.error('请选择一行')
      }
    },
    // 表格单选事件
    selectChangeEvent () {
      this.selectData = this.$refs.addlstinfoTable.getCheckboxRecords();
    },
  },
};
</script>
    <style scoped>
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
</style>
