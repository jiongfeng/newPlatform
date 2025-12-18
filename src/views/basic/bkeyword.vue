<template>
  <div class="app-container">
    <el-row>
      <!-- <el-form id="searchform"
               label-width="80px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="标签:">
              <el-select v-model="searchform.taglist"
                         placeholder="请选择"
                         clearable
                         filterable
                         size="mini"
                         style="width: 80%">
                <el-option v-for="item in showModel.taglistOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form> -->
      <vxe-toolbar :custom="{ immediate: true }"
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <!-- <el-button type="primary"
                     icon="fa fa-search"
                     size="mini"
                     @click="getDataFirstPage"> 搜索</el-button> -->
          <el-button type="primary"
                     icon="fa fa-plus"
                     @click="increase"
                     size="mini">
            新增</el-button>
          <el-button type="primary"
                     icon="fa fa-edit"
                     @click="detail"
                     size="mini">
            详情</el-button>
          <el-button type="danger"
                     size="mini"
                     icon="fa fa-trash-o"
                     :disabled="delDisable"
                     :title="delTitle"
                     @click="delInfo">
            删除</el-button>
          <el-button type="danger"
                     size="mini"
                     icon="fa fa-check"
                     @click="initVal">
            敏感词检查</el-button>
          <el-input v-model="searchVal"
                    size="mini"
                    @input="searchEvent"
                    style="
              display: inline-block;
              width: 200px;
              float: right;
              margin-right: 10px;
            ">
            <i slot="prefix"
               class="el-input__icon el-icon-search"></i>
          </el-input>
          <!-- <el-button type="primary"
                     size="mini"
                     icon="fa fa-tags"
                     @click="taginfo"> 标签</el-button> -->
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
                 ref="xTable"
                 row-id="id"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent"
                 :export-config="{}"
                 empty-text="暂无数据"
                 :data="tableData"
                 @cell-dblclick="upDate"
                 :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
                 v-loading="loading">

        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          :formatter="column.field === 'state' ? statusFormatter : null"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'taglist'">
            <span v-if="row.taglist == '*'">
              <span style="color: #f56c6c">未分组</span>
            </span>
            <span v-else>
              <span>{{ taglistFomart(row.taglist) }}</span>
            </span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'chnllist'">
            {{ row.chnllist.replace(/^,*|,*$/g, "") }}
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'state'">
            <span v-if="row.state == '0' || row.state == '1'">
              <el-tooltip effect="light"
                          :content="row.state == 0 ? '点击停用' : '点击启用'"
                          placement="right">
                <button @click.stop="() => {}"
                        style="background-color: transparent; border: transparent">
                  <el-switch v-model="row.state"
                             @change="batchStartOrStop(row)"
                             active-value="0"
                             inactive-value="1"
                             active-color="#13ce66"
                             inactive-color="#909399">
                  </el-switch>
                </button>
              </el-tooltip>
            </span>
            <span v-else-if="row.state == '2'"
                  style="color: #f56c6c">异常</span>
            <span v-else>{{ row.state }}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager align="left"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 v-show="tablePage.totalResult>0"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager align="right"
                 size="mini"
                 v-show="tablePage.totalResult>0"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </el-row>
    <bkword-dialog ref="bkwordDialog"
                   :id="dialogId"
                   :visible.sync="dialogVisible"
                   :options="showModel"
                   @get-data="getDataFirstPage"></bkword-dialog>
    <check-dialog ref="checkDialog"
                  :visible.sync="initValDialog.dialogVisible"></check-dialog>
  </div>
</template>

<script>
import {
  getbKeyWord,
  getDelTw,
  getTwUpdStat,
} from "@/api/bkeyword";
import bkwordDialog from "@/views/basic/components/bkwordDialog";
import checkDialog from "@/views/basic/components/checkDialog";
import { deepClone, paging } from "@/utils";
import { paramsToFormData } from "@/utils/tools";
import XEUtils from "xe-utils";

export default {
  name: "bkeyword",
  components: { bkwordDialog, checkDialog },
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
        return "请选择内容敏感词！";
      }
      return "删除选中的内容敏感词";
    },
    taglistFomart () {
      return (data) => {
        let kbtag = [];
        for (let i = 0; i < this.showModel.taglistOptions.length; i++) {
          let taglist = data.split(",");
          for (let j = 0; j < taglist.length; j++) {
            if (this.showModel.taglistOptions[i].value === taglist[j]) {
              kbtag.push(this.showModel.taglistOptions[i].label);
            }
          }
        }
        return kbtag.join(",");
      };
    },
  },
  data () {
    return {
      searchform: {
        taglist: "",
        sortby: 'lasttime',
        order: 'desc'
      },
      showModel: {
        customerListOptions: [], //敏感词检查里的发送账号
        taglistOptions: [], // 敏感词分组标签 add by hxl 20190822 下拉框里的标签
        dialongTaglistOptions: [],
      },
      tablePage: {
        currentPage: 1,
        pageSize: 15,
        totalResult: 0,
      },
      allTableData: [],
      tableData: [],
      selectData: [],
      tableColumnList: [
        { type: "checkbox", width: "35px" },
        { field: "id", title: "编号", sortable: true },
        { field: "chklvl", title: "等级", sortable: true },
        // { field: 'taglist', title: '分组标签', sortable: true, visible: true },
        {
          field: "custlvllist",
          title: "账号等级列表",
          sortable: true,
          visible: false,
        },
        {
          field: "chnllist",
          title: "通道列表",
          sortable: true,
          visible: false,
        },
        { field: "custno", title: "短信账号", sortable: true, visible: false },
        {
          field: "regexpr",
          title: "正则表达式",
          sortable: true,
          visible: true,
          "min-width": "25%",
        },
        {
          field: "state",
          title: "状态",
          sortable: true,
          visible: true,
          type: "html",
          align: "center",
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          visible: true,
          width: 140,
        },
        {
          field: "remark",
          title: "备注",
          width: 250,
        },
      ],
      loading: false,

      dialogId: "",
      dialogVisible: false,
      // 敏感词检查弹框
      initValDialog: {
        dialogId: "",
        dialogVisible: false,
      },
      // 标签弹框
      taginfoDialog: {
        dialogId: "",
        dialogVisible: false,
      },
      searchVal: "",
    };
  },
  mounted () {
    this.getData();
  },
  methods: {
    //当vxe-table组件导出时状态没翻译 add by zhy 20231107
    statusFormatter ({ cellValue }) {
      if (cellValue == 0) {
        return '启用';
      } else {
        return '停用';
      }
    },
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "id",
          "chklvl",
          "chnllist",
          "regexpr",
          "lasttime",
          "remark",
        ];
        let filterTableData = this.allTableData.filter((item) =>
          searchProps.some(
            (key) =>
              XEUtils.toValueString(item[key])
                .toLowerCase()
                .indexOf(filterName) > -1
          )
        );
        this.tablePage.currentPage = currentPage;
        this.tablePage.totalResult = filterTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          filterTableData
        ).data;
      } else {
        this.tablePage.currentPage = currentPage;
        this.tablePage.totalResult = this.allTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
      this.selectData = []
    },
    getDataFirstPage () {
      this.searchVal = ''
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.tableData = paging(this.tablePage.currentPage, this.tablePage.pageSize, this.allTableData).data; // 前端分页

      this.searchEvent(this.searchVal, currentPage); // 筛选

      this.selectData = [];
      this.$refs.xTable.clearCurrentRow();
      // await this.getData();
    },
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
    },
    // 新增
    increase () {
      this.dialogVisible = true;
      this.dialogId = "0";
    },
    // 修改
    upDate ({ row }) {
      this.dialogVisible = true;
      this.dialogId = row.id;
    },
    // 敏感词检查
    initVal () {
      this.initValDialog.dialogVisible = true;
    },
    // 标签
    taginfo () {
      this.$router.push({ name: "敏感词分组标签", params: {} });
    },
    async batchStartOrStop (row) {
      let ids = "";
      let state = "";
      ids = row.id;
      state = row.state;
      const res = await getTwUpdStat(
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
    delInfo () {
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
          const res = await getDelTw(paramsToFormData({ ids: ids, state: 2 }));
          if (res.rspcode === "00000") {
            this.$message.success("删除成功!");
            await this.getData();
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    async getData () {
      this.loading = true;
      let params = {}
      if (this.searchform.sortby || this.searchform.order) params.orderby = this.searchform.sortby + ' ' + this.searchform.order
      await getbKeyWord(params)
        .then(async (res) => {
          if (res.rspcode === "00000") {
            // let datas = res.data.reverse(); // 解决页面刚进入时时间排序出错 add by zhy 20231027
            this.allTableData = deepClone(res.data);
            this.allTableData.sort((a, b) => {
              return b.lasttime.localeCompare(a.lasttime);
            });
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.tablePage.totalResult = parseInt(res.totalnum);
            this.searchEvent(); //筛选
            this.selectData = [];
            await this.$refs.xTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 排序
    tableSort ({ order, property }) {
      let tmpAllData = []
      if (property == 'id') {
        tmpAllData = deepClone(
          this.allTableData.slice().sort((a, b) => {
            if (order == "asc") {
              return a[property] - b[property];
            } else {
              return b[property] - a[property];
            }
          })
        );
      } else {
        tmpAllData = deepClone(
          this.allTableData.slice().sort((a, b) => {
            if (order == "asc") {
              return a[property].localeCompare(b[property]);
            } else {
              return b[property].localeCompare(a[property]);
            }
          })
        );
      }
      let changeData = []
      this.searchVal ? changeData = this.tableData : changeData = tmpAllData
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        changeData
      ).data;
      return sortedData;
    },
    //点击详情 add by zhy 20230712
    detail () {
      if (this.selectData.length == 1) {
        this.dialogVisible = true;
        this.dialogId = this.selectData[0].id;
      } else {
        this.$message.error("请选择一行");
      }
    },
  },
};
</script>

<style scoped>
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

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
