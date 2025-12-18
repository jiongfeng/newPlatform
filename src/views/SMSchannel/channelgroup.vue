<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="8">
        <vxe-toolbar
          ref="xToolbar2"
          :custom="{ immediate: true }"
          :refresh="{ query: Getrchnlgrplist }"
        >
          <template #buttons>
            <el-button
              type="primary"
              size="mini"
              icon="fa fa-plus"
              @click="addChannelGroupItem"
            >
              新增
            </el-button>
            <el-button
              type="primary"
              size="mini"
              icon="fa fa-edit"
              @click="detail"
            >
              详情
            </el-button>
            <el-button
              type="danger"
              size="mini"
              icon="fa fa-trash-o"
              :disabled="delGroupDisable"
              :title="delGroupTitle"
              @click="delGroupInfo"
            >
              删除
            </el-button>
          </template>
        </vxe-toolbar>
        <div style="margin-top: -5px; margin-bottom: 5px">
          <vxe-input
            v-model="filterText"
            placeholder="输入关键词进行过滤"
            @keyup="searchEvent1"
            style="width: 100%"
          >
            <i slot="suffix" class="fa fa-search"></i>
          </vxe-input>
        </div>
        <vxe-table
          ref="chnlGroupTable2"
          :data="tableGroupData"
          border
          stripe
          round
          auto-resize
          size="mini"
          max-height="400"
          show-overflow
          :tooltip-config="{ theme: 'light' }"
          row-id="chnlgrpno"
          highlight-hover-row
          highlight-current-row
          :export-config="{}"
          :sort-config="{
            defaultSort: { field: 'lasttime', order: 'desc' },
            trigger: 'cell',
          }"
          @cell-dblclick="editChannelGroupItemClick"
          @current-change="selectGroupChangeEvent"
          v-loading="loading"
        >
          <vxe-column
            v-for="(column, index) in tableGroupColumnList"
            :key="index"
            v-bind="column"
          >
<!--            <template v-slot="{ row }" v-if="column.field == 'chnlgrpno'">-->
<!--              {{ row.chnlgrpno + "-" + row.chnlgrpname }}-->
<!--            </template>-->
            <template v-slot="{ row }" v-if="column.field == 'state'">
              <el-tooltip
                v-if="row.state === '0' || row.state === '1'"
                effect="light"
                :content="row.state == 0 ? '点击停用' : '点击启用'"
                placement="right"
              >
                <button
                  @click.stop="() => {}"
                  style="background-color: transparent; border: transparent"
                >
                  <el-switch
                    v-model="row.state"
                    @change="batchStartOrStop($event, row)"
                    active-value="0"
                    inactive-value="1"
                    active-color="#13ce66"
                    inactive-color="#909399"
                  >
                  </el-switch>
                </button>
              </el-tooltip>
            </template>
          </vxe-column>
        </vxe-table>
      </el-col>
      <el-col :span="16">
        <vxe-toolbar
          ref="xToolbar1"
          :custom="{ immediate: true }"
          :refresh="{ query: getDataFirstPage }"
          export
        >
          <template #buttons>
            <el-button
              type="primary"
              icon="fa fa-plus"
              v-show="btnShow"
              size="mini"
              @click="addInfo"
              >添加成员
            </el-button>
            <el-button
              type="danger"
              v-show="btnShow"
              icon="fa fa-trash-o"
              :disabled="delDisable"
              :title="delTitle"
              @click="delInfo"
              size="mini"
              >删除成员
            </el-button>
            <el-input
              v-model="searchVal"
              size="mini"
              @input="searchEvent"
              style="
                display: inline-block;
                width: 200px;
                float: right;
                margin-right: 10px;
              "
            >
              <i slot="prefix" class="el-input__icon el-icon-search"></i>
            </el-input>
          </template>
        </vxe-toolbar>
        <vxe-table
          ref="chnlGroupTable"
          :data="tableData"
          border
          stripe
          round
          auto-resize
          size="mini"
          row-id="chnlno"
          show-overflow
          :tooltip-config="{ theme: 'light' }"
          highlight-hover-row
          highlight-current-row
          :export-config="{
            filename: '表格导出',
            modes: ['current'],
            columnFilterMethod: (v) => v.column.property,
            // data: allTableData,
          }"
          @current-change="selectChangeEvent"
          @cell-dblclick="editInfo"
          v-loading="loading"
        >
          <vxe-column
            v-for="(column, index) in tableColumnList"
            :key="index"
            v-bind="column"
          >
            <template v-slot="{ row }" v-if="column.field === 'state'">
              <span v-if="row.state == '0'" style="color: #1ab394">启用</span>
              <span v-else-if="row.state == '1'" style="color: #ed5666"
                >停用</span
              >
              <span v-else></span>
            </template>

            <template v-slot="{ row }" v-else-if="column.field == 'teletp'">
              {{ teletpFormatter(row.teletp) }}
            </template>

<!--            <template v-slot="{ row }" v-else-if="column.field == 'chnlno'">-->
<!--              {{ row.chnlno + "-" + row.iserviceno }}-->
<!--            </template>-->
          </vxe-column>
        </vxe-table>
        <div>
          <vxe-pager
            style="float: left"
            align="left"
            size="mini"
            :layouts="['Sizes', 'Total']"
            :current-page.sync="tablePage.currentPage"
            :page-size.sync="tablePage.pageSize"
            :total="tablePage.totalResult"
            @page-change="handlePageChange"
          >
          </vxe-pager>

          <vxe-pager
            align="right"
            size="mini"
            :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
            :current-page.sync="tablePage.currentPage"
            :page-size.sync="tablePage.pageSize"
            :total="tablePage.totalResult"
            @page-change="handlePageChange"
          >
          </vxe-pager>
        </div>
      </el-col>
    </el-row>
    <channel-group-addor-update-dialog
      ref="channelGroupAddOrUpdateDialog"
      :visible.sync="modal_dialog"
      :id="dialogId"
      @get-data="refreshGroup"
    />
    <channel-group-add-info-dialog
      ref="channelGroupAddInfoDialog"
      :visible.sync="deatil_dialog"
      :id="dialogId"
      :chnlgrpno="chnlgrpno"
      @get-data="getDataFirstPage"
    />
  </div>
</template>

<script>
import XEUtils from "xe-utils";
import ChannelGroupAddorUpdateDialog from "@/views/SMSchannel/components/channelgroupAddorupdateDialog";
import ChannelGroupAddInfoDialog from "@/views/SMSchannel/components/channelgroupAddInfoDialog";
import {
  batchStartOrStop,
  delChnlGropInfo,
  delmember,
  getmemberlist,
  getrchnlgrplist,
} from "@/api/SMSchannel/channelGroup";
import { deepClone, paging } from "@/utils";

export default {
  name: "channelgroup",
  components: {
    ChannelGroupAddorUpdateDialog,
    ChannelGroupAddInfoDialog,
  },
  computed: {
    // 删除按钮是否不能使用
    delDisable() {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 删除按钮的title
    delTitle() {
      let data = this.selectData;
      if (data.length == 0) {
        return "请选择通道成员！";
      }
      return "删除选中的通道成员";
    },
    // 通道组删除按钮是否不能使用
    delGroupDisable() {
      let data = this.selectGroupData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 通道组删除按钮的title
    delGroupTitle() {
      let data = this.selectGroupData;
      if (data.length == 0) {
        return "请选择通道组！";
      }
      return "删除选中的通道组";
    },
    btnShow() {
      return this.selectGroupData.length != "0";
    },
  },
  data() {
    return {
      //分页
      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
      tableData: [],
      selectData: [],
      allTableData: [],
      tableColumnList: [
        {
          field: "chnlgrpno",
          title: "通道组编号",
          sortable: true,
          "min-width": 100,
        },
        {
          field: "chnlno",
          title: "通道编号",
          sortable: true,
          "min-width": 120,
        },
        {
          field: "chnlname",
          title: "通道名称",
          sortable: true,
          "min-width": 100,
        },
        {
          field: "teletp",
          title: "运营商",
          sortable: true,
          visible: false,
          "min-width": 80,
        },
        {
          field: "iserviceno",
          title: "接入码",
          sortable: true,
          visible: false,
          "min-width": 80,
        },
        {
          field: "chnllvl",
          title: "通道等级",
          sortable: true,
          "min-width": 100,
        },
        {
          field: "wt",
          title: "权重",
          sortable: true,
          "min-width": 80,
        },
        {
          field: "state",
          title: "状态",
          sortable: true,
          "min-width": 80,
        },
        {
          field: "remark",
          title: "备注",
          visible: false,
          "min-width": 80,
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          visible: false,
          "min-width": 160,
        },
      ],
      loading: false,

      filterText: "",
      allGroupTableData: [],
      selectGroupData: [],
      tableGroupData: [],
      tableGroupColumnList: [
        {
          field: "chnlgrpno",
          title: "通道组名称",
          sortable: true,
          type: "html",
        },
        {
          field: "state",
          title: "状态",
          sortable: true,
          width: 80,
          type: "html",
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          visible: false,
        },
      ],

      modal_dialog: false,
      dialogId: "",
      chnlgrpno: "",

      deatil_dialog: false,
      searchVal: "",
    };
  },
  async mounted() {
    await this.Getrchnlgrplist();
    this.searchEvent1();
  },
  methods: {
    // 搜索
    searchEvent(searchVal, currentPage = 1) {
      const filterTableData = this.$searchEvent(
        this.allTableData,
        this.$refs.chnlGroupTable.getColumns(),
        this.searchVal
      ); // 公共方法
      this.tablePage.currentPage = currentPage;
      this.tablePage.totalResult = filterTableData.length;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        filterTableData
      ).data;
      this.selectData = [];
      this.$refs.chnlGroupTable.clearCurrentRow();

      // this.$refs.chnlGroupTable.clearCheckboxRow();
    },
    teletpFormatter(data) {
      data = data.replace(/\b(1|2|3|4|5)\b/g, function ($0, $1) {
        return {
          1: "移动",
          2: "联通",
          3: "电信",
          4: "虚拟运营商",
          5: "物联网",
        }[$1];
      });

      if (data != "*") {
        data = data.substr(1, data.length - 2);
      }
      return data;
    },
    // 当前行改变
    selectChangeEvent({ row }) {
      this.selectData = [row];
    },
    // 通道组当前行改变
    async selectGroupChangeEvent({ row }) {
      this.searchVal = "";
      this.selectGroupData = [row];
      await this.getData();
    },

    // 通道组过滤筛选
    searchEvent1() {
      const filterTableData = this.$searchEvent(
        this.allGroupTableData,
        this.$refs.chnlGroupTable2.getColumns(),
        this.filterText
      ); // 公共方法
      this.tableGroupData = filterTableData;
      this.selectGroupData = [];
      this.$refs.chnlGroupTable2.clearCurrentRow();
      // this.$refs.chnlGroupTable2.clearCheckboxRow();

      // 同时右侧表格清空
      this.tablePage.currentPage = 1;
      this.tableData = [];
      this.allTableData = [];
      this.tablePage.totalResult = 0;
      this.selectData = [];
      this.$refs.chnlGroupTable.clearCurrentRow();
    },

    getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },

    // 子组件弹窗关闭返回事件
    refreshGroup() {
      this.Getrchnlgrplist();
    },

    /* 新增通道组 */
    addChannelGroupItem() {
      this.modal_dialog = true;
      this.dialogId = "0";
    },

    /* 修改通道组 */
    editChannelGroupItemClick({ row }) {
      this.modal_dialog = true;
      this.dialogId = row.chnlgrpno;
    },

    /* 启用或停用 */
    async batchStartOrStop(val, row) {
      const formData = new FormData();
      formData.append("chnlgrpnos", row.chnlgrpno);
      formData.append("state", val);
      const res = await batchStartOrStop(formData);
      if (res.rspcode === "00000") {
        if (val == 0) {
          this.$message.success("启用成功！");
        } else {
          this.$message.success("停用成功！");
        }
        // this.selectGroupData[0].chnlgrpno = ''
      } else {
        row.state = row.state == 0 ? "1" : "0";
      }
    },

    /* 删除通道组 */
    delGroupInfo() {
      let selectData = this.selectGroupData;
      if (selectData.length <= 0) {
        this.$message.error("请选择一行！");
        return;
      }
      let ids = "";
      let itmp = 0;
      for (let i = 0; i < selectData.length; i++) {
        if (selectData[i].chnlgrpno != 0) {
          ids += selectData[i].chnlgrpno + ",";
        } else {
          itmp = 1;
        }
      }

      this.$confirm(
        "确认要删除这" + (selectData.length - itmp) + "个通道组吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      ).then(() => {
        const formData = new FormData();
        formData.append("chnlgrpnos", ids);
        delChnlGropInfo(formData).then((res) => {
          if (res.rspcode === "00000") {
            this.$message.success("删除成功！");
            this.Getrchnlgrplist();
          }
        });
      });
    },

    /* 新增通道成员 */
    addInfo() {
      this.deatil_dialog = true;
      this.dialogId = "0";
      this.chnlgrpno = this.selectGroupData[0].chnlgrpno;
    },

    /* 修改通道成员 */
    editInfo({ row }) {
      this.deatil_dialog = true;
      this.dialogId = row.chnlno;
      this.chnlgrpno = row.chnlgrpno;
    },

    /* 删除通道成员 */
    delInfo() {
      let that = this;
      let groupId = this.selectData[0].chnlgrpno;
      let id = this.selectData[0].chnlno;
      this.$confirm("确认要删除这1条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        const formData = new FormData();
        formData.append("chnlgrpno", groupId);
        formData.append("chnlnos", id);
        delmember(formData).then((res) => {
          if (res.rspcode === "00000") {
            setTimeout(function () {
              that.$message.success("删除成功！");
              that.getData();
            }, 100);
          }
        });
      });
    },
    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.searchEvent(this.searchVal, currentPage); // 筛选
      this.selectData = [];
      await this.getData();
    },
    // 获取表格数据
    async getData() {
      let param = {};
      if (this.selectGroupData[0].chnlgrpno) {
        param.chnlgrpno = this.selectGroupData[0].chnlgrpno;
      }

      const res = await getmemberlist(param);
      if (res.rspcode === "00000") {
        this.allTableData = deepClone(res.data);

        for (let i = 0; i < this.allTableData.length; i++) {
          this.allTableData[i].chnlno = this.allTableData[i].chnlno + "-" + this.allTableData[i].iserviceno;
        }

        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data;
        this.tablePage.totalResult = parseInt(res.totalnum);
        this.selectData = [];
        await this.$refs.chnlGroupTable.clearCurrentRow();
      }
    },

    // 排序
    tableSort({ order, property }) {
      return this.$tableSort(
        order,
        property,
        this.allTableData,
        this.$refs.chnlGroupTable.getColumns(),
        this.searchVal,
        this.tablePage.currentPage,
        this.tablePage.pageSize
      ); // 公共方法
    },
    /* 获取通道组列表 */
    async Getrchnlgrplist() {
      this.loading = true;
      this.tableGroupData = [];
      await getrchnlgrplist()
        .then(async (res) => {
          if (res.rspcode === "00000") {
            this.allGroupTableData = res.data;

            for (let i = 0; i < this.allGroupTableData.length; i++) {
              this.allGroupTableData[i].chnlgrpno = this.allGroupTableData[i].chnlgrpno + "-" + this.allGroupTableData[i].chnlgrpname;
            }

            this.tableGroupData = this.allGroupTableData;
            // this.totalResult = parseInt(res.totalnum);
            this.selectGroupData = [];

            this.filterText = "";
            this.selectGroupData[0].chnlgrpno = 1;
            await this.getData();
            await this.$refs.chnlGroupTable2.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },

    //详情 add by zhy 20230710
    detail() {
      if (this.selectGroupData.length !== 1) {
        this.$message.error("请选择一行");
      } else {
        this.modal_dialog = true;
        this.dialogId = this.selectGroupData[0].chnlgrpno;
      }
    },
  },
};
</script>

<style scoped>
/deep/ .el-dialog__wrapper {
  overflow-y: hidden;
}

/*高亮颜色*/
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

/deep/ .el-dialog__wrapper {
  overflow: hidden;
}
</style>
