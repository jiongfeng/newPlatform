<template>
  <div class="app-container">
    <el-row>
      <vxe-toolbar
        :custom="{ immediate: true }"
        ref="xToolbar"
        export
        :refresh="{ query: getDataFirstPage }"
      >
        <template v-slot:buttons>
          <!-- <el-button
            type="primary"
            size="mini"
            icon="fa fa-search"
            @click="getDataFirstPage"
          >
            搜索
          </el-button> -->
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
            @click="detail"
          >
            修改
          </el-button>
          <el-button
            type="danger"
            size="mini"
            icon="fa fa-trash-o"
            :disabled="delDisable"
            :title="delTitle"
            @click="delInfo"
          >
            删除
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
      <!-- 表格本体 -->
      <vxe-table
        highlight-hover-row
        size="mini"
        border
        row-key
        show-overflow
        stripe
        round
        auto-resize
        ref="xTable"
        row-id="id"
        @checkbox-change="selectChangeEvent"
        @checkbox-all="selectChangeEvent"
        :export-config="{
          filename: '表格导出',
          modes: ['all'],
          columnFilterMethod: (v) => v.column.property,
          data: allTableData,
        }"
        empty-text="暂无数据"
        :data="tableData"
        :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
        @cell-dblclick="upDate"
        v-loading="loading"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          :formatter="column.field === 'state' ? statusFormatter : null"
          v-bind="column"
        >
          <template v-slot="{ row }" v-if="column.field == 'grp'">
            {{ grpFomart(row.grp) }}
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'chnlno'">
            {{ serverchange(row.chnlno) }}
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'state'">
            <el-tooltip
              effect="light"
              :content="row.state == 0 ? '点击停用' : '点击启用'"
              placement="right"
            >
              <button
                @click.stop="() => {}"
                style="background-color: transparent; border: transparent"
              >
                <el-switch
                  type="primary"
                  v-model="row.state"
                  @change="batchStartOrStop(row)"
                  active-value="0"
                  inactive-value="1"
                  active-color="#13ce66"
                  inactive-color="#909399"
                >
                </el-switch>
              </button>
            </el-tooltip>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'protocol'">
            <span v-if="row.protocol == '1'">解约</span>
            <span v-else-if="row.protocol == '2'">签约查询</span>
            <span v-else-if="row.protocol == '3'">余额查询</span>
            <span v-else-if="row.protocol == '4'">解除退订代码</span>
            <span v-else>{{ row.protocol }}</span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'teletp'">
            <span v-for="(item, index) in teletpOptions" :key="index">
              <span v-if="item.value === row.teletp">{{ item.label }}</span>
            </span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'province'">
            <span v-for="(item, index) in provinceOptions" :key="index">
              <span v-if="item.value === row.province">{{ item.label }}</span>
            </span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager
        align="left"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="tablePage.totalResult"
        :layouts="['Sizes', 'Total']"
        @page-change="handlePageChange"
        style="float: left"
      >
      </vxe-pager>
      <vxe-pager
        align="right"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="tablePage.totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      >
      </vxe-pager>
    </el-row>
    <mocd-dialog
      ref="mocdDialog"
      :id="dialogId"
      :teletpOptions="teletpOptions"
      :provinceOptions="provinceOptions"
      :visible.sync="dialogVisible"
      @get-data="getDataFirstPage"
    >
    </mocd-dialog>
  </div>
</template>

<script>
import {
  getDelMoCD,
  getMoCDLst,
  getMoCDStat,
  getProvinceLst,
  getLst,
} from "@/api/basicSetting";
import { paramsToFormData } from "@/utils/tools";
import MocdDialog from "@/views/basic/components/mocdDialog";
import XEUtils from "xe-utils";
import { deepClone, paging } from "@/utils";
import { getChnlNoLst } from "@/api/commonApi";

export default {
  name: "mocd",
  components: { MocdDialog },
  computed: {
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
        return "请选择上行代码！";
      }
      return "删除选中的上行代码";
    },
    grpFomart() {
      return (data) => {
        switch (data) {
          case "1":
            return "退订";
          case "2":
            return "骂人语言";
          case "3":
            return "咨询语言";
          default:
            return data;
        }
      };
    },
  },
  data() {
    return {
      formModel: {
        cont: "",
        cdnm: "",
        chnlno: "",
      }, // 搜索条件 add by zhy 20230719
      searchVal: "",
      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
      allTableData: [],
      tableData: [],
      selectData: [],
      tableColumnList: [
        {
          type: "checkbox",
          width: "40px",
        },
        {
          field: "cont",
          title: "上行内容",
          "min-width": "80px",
        },
        {
          field: "cdnm",
          title: "名称",
          "min-width": "80px",
        },
        {
          field: "dspaddr",
          title: "分发地址",
          "min-width": "300px",
        },
        {
          field: "protocol",
          title: "分发协议",
          "min-width": "80px",
        },
        {
          field: "chnlno",
          title: "发送通道",
          "min-width": "120px",
        },
        {
          field: "teletp",
          title: "运营商",
          "min-width": "80px",
        },
        {
          field: "province",
          title: "号码省份",
          "min-width": "120px",
        },
        {
          field: "state",
          title: "状态",
          type: "html",
          align: "center",
          "min-width": "80px",
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          "min-width": 150,
        },
        {
          field: "remark",
          title: "备注",
          "min-width": 200,
        },
      ],
      loading: false,

      dialogId: "",
      dialogVisible: false,
      provinceOptions: [],
      teletpOptions: [],
      channelListOptions: [], //通道列表 add by zhy 20230719
    };
  },
  mounted() {
    this.getData();
    this.getProvinceLst();
    this.GetChnlNoLsts();
    this.getLst();
  },
  methods: {
    //当vxe-table组件导出时状态没翻译 add by zhy 20231107
    statusFormatter({ cellValue }) {
      if (cellValue == "0") {
        return "启用";
      } else {
        return "停用";
      }
    },
    getDataFirstPage() {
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
    // 表格单选事件
    selectChangeEvent({ row }) {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
    },
    // 新增
    increase() {
      this.dialogVisible = true;
      this.dialogId = "0";
    },
    // 修改
    upDate({ row }) {
      this.dialogVisible = true;
      this.dialogId = row.id;
    },
    // 启用|停用
    async batchStartOrStop(row) {
      let ids = "";
      let state = "";
      ids = row.id;
      state = row.state;
      const res = await getMoCDStat(
        paramsToFormData({ ids: ids, state: state })
      );
      if (res.rspcode === "00000") {
        if (state == 0) {
          this.$message.success("启用成功！");
        } else {
          this.$message.success("停用成功！");
        }
      } else {
        row.state = row.state == 0 ? "1" : "0";
      }
    },
    // 删除
    delInfo() {
      let data = this.selectData;
      if (data.length !== 1) {
        this.$message.error("请选择一行！");
        return;
      }

      let ids = this.selectData[0].id;

      this.$confirm("确认要删除这一条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const res = await getDelMoCD(
            paramsToFormData({ ids: ids, state: 2 })
          );
          if (res.rspcode === "00000") {
            this.$message.success("删除成功!");
            await this.getData();
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    async getData() {
      this.loading = true;
      let params = {};
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      if (this.formModel.cont) params.cont = this.formModel.cont;
      if (this.formModel.cdnm) params.cdnm = this.formModel.cdnm;
      if (this.formModel.chnlno) params.chnlno = this.formModel.chnlno;
      await getMoCDLst(params)
        .then(async (res) => {
          if (res.rspcode === "00000") {
            this.allTableData = deepClone(res.data);
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.tablePage.totalResult = parseInt(res.totalnum);
            this.searchEvent(); //筛选
            this.selectData = [];
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 搜索
    searchEvent(searchVal, currentPage = 1) {
      const filterTableData = this.$searchEvent(
        this.allTableData,
        this.$refs.xTable.getColumns(),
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
      // this.$refs.xTable.clearCurrentRow();
      this.$refs.xTable.clearCheckboxRow();
    },
    // 排序
    tableSort({ order, property }) {
      return this.$tableSort(
        order,
        property,
        this.allTableData,
        this.$refs.xTable.getColumns(),
        this.searchVal,
        this.tablePage.currentPage,
        this.tablePage.pageSize
      ); // 公共方法
    },
    //获取省份列表 add by zhy 20230719
    getProvinceLst() {
      getProvinceLst().then((res) => {
        // this.provinceOptions = res.data
        this.provinceOptions = res.data.map(function (item) {
          return {
            value: item.code,
            label: item.name,
          };
        });
      });
    },
    // 获取通道列表 add by zhy 20230719
    async GetChnlNoLsts() {
      let list = [];
      const res = await getChnlNoLst();
      if (res.rspcode === "00000") {
        for (let i = 0; i < res.data.length; i++) {
          let status = "";
          if (res.data[i].state == "1") {
            status = "(已停用)";
          } else {
            status = "";
          }
          list.push({
            value: res.data[i].chnlno,
            label: res.data[i].chnlno + "-" + res.data[i].chnlname + status,
            servno: res.data[i].servno,
          });
        }
        this.channelListOptions = list;
      }
    },
    serverchange(data) {
      for (var i = 0; i < this.channelListOptions.length; i++) {
        if (data == this.channelListOptions[i].value) {
          return (
            this.channelListOptions[i].value +
            "-" +
            this.channelListOptions[i].servno
          );
        }
      }
      return data;
    },
    //详情 add by zhy 20230719
    detail() {
      if (this.selectData.length !== 1) {
        this.$message.error("请选择表格中的一行");
      } else {
        this.dialogVisible = true;
        this.dialogId = this.selectData[0].id;
      }
    },
    //获取运营商列表 add by zhy 20230714
    async getLst() {
      var phonesetvalue = [];
      var phonesetlabel = [];
      this.teletpOptions = [];
      const res = await getLst();
      let data = res.data;
      for (var i = 0; i < data.length; i++) {
        if (data[i].telecom === "mobile") {
          phonesetvalue[i] = "1";
          phonesetlabel[i] = "移动";
        } else if (data[i].telecom === "unicom") {
          phonesetvalue[i] = "2";
          phonesetlabel[i] = "联通";
        } else if (data[i].telecom === "telecom") {
          phonesetvalue[i] = "3";
          phonesetlabel[i] = "电信";
        } else if (data[i].telecom === "vir") {
          phonesetvalue[i] = "4";
          phonesetlabel[i] = "虚拟运营商";
        } else if (data[i].telecom === "iot") {
          phonesetvalue[i] = "5";
          phonesetlabel[i] = "物联网";
        } else if (data[i].telecom === "all") {
          phonesetvalue[i] = "0";
          phonesetlabel[i] = "全网";
        }
        if (data[i].state === "0") {
          this.teletpOptions.push({
            value: phonesetvalue[i],
            label: phonesetlabel[i],
          });
        } else {
          this.teletpOptions.push({
            value: phonesetvalue[i],
            label: phonesetlabel[i] + "(已停用)",
          });
        }
      }
    },
  },
};
</script>

<style scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
.mocditem {
  margin-bottom: unset;
}
/* 控制搜索条件选框 */
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
</style>
