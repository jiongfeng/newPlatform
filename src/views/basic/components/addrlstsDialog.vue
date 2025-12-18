<template>
  <div>
    <el-dialog title="我的通讯录"
               :visible="visible"
               @close="close"
               top="5vh">
      <el-form>
        <el-row>
          <el-form-item label="通讯录">
            <el-select v-model="detailModel.addrlst"
                       filterable
                       size="small"
                       placeholder="请选择"
                       @change="getDataFirstPage">
              <el-option v-for="item in addrlstListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value"></el-option>
            </el-select>
          </el-form-item>
        </el-row>
        <el-row>
          <div>
            <vxe-toolbar :custom="{ immediate: true }"
                         export
                         ref="xToolbar"
                         :refresh="{ query: getDataFirstPage }">
              <template v-slot:buttons>
                <el-button type="primary"
                           size="mini"
                           @click="addrlstPhone">确认选择</el-button>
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
              </template>
            </vxe-toolbar>
            <vxe-table highlight-hover-row
                       size="mini"
                       border
                       row-key
                       show-overflow
                       stripe
                       round
                       auto-resize
                       highlight-current-row
                       ref="addrTable"
                       max-height="400px"
                       :export-config="{}"
                       :row-id="rowId"
                       empty-text="暂无数据"
                       :data="tableData"
                       v-loading="loading"
                       @checkbox-change="selectChangeEvent"
                       @checkbox-all="selectChangeEvent">
              <vxe-table-column v-for="(column, index) in tableColumnList"
                                :key="index"
                                v-bind="column"></vxe-table-column>
            </vxe-table>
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
          <br /><!--无敌布局 add by ? 2022/11/8-->
          <el-row>
            <el-button size="mini"
                       style="float: right"
                       @click="close">关闭</el-button>
          </el-row>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import XEUtils from "xe-utils";
import { getAddrPhoneList, getaddrInfo } from "@/api/smssending.js";
import { deepClone, paging } from "@/utils/index.js";

export default {
  name: "addrlsts-dialog",
  components: {},
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        await this.getAddrPhoneList();
      }
    },
  },
  data () {
    return {
      addrlstListOptions: [], // 通讯录列表
      detailModel: {
        addrlst: "",
      },
      searchVal: "",
      tableColumnList: [
        { field: "", type: "checkbox", width: 40 },
        { field: "phone", title: "号码" },
        { field: "usrnm", title: "用户姓名" },
        {
          field: "status",
          title: "状态",
          formatter: function (value, row, index) {
            if (value.cellValue == "0") {
              return "启用";
            } else if (value.cellValue == "1") {
              return "停用";
            }
          },
        },
      ],
      loading: false, // 表格是否加载中
      rowId: "uid",
      selectSubsUserData: [], // 选中号码
      allTableData: [],
      tableData: [], // 显示表格内容 列表顺序与实际显示顺序不同
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
    };
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /* 搜索事件 */
    searchEvent () {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const filterRE = /filterName/gi;
        const searchProps = ["phone", "usrnm", "status"];
        const rest = this.allTableData.filter((item) =>
          searchProps.some(
            (key) =>
              XEUtils.toValueString(item[key])
                .toLowerCase()
                .indexOf(filterName) > -1
          )
        );
        this.tableData = rest.map((row) => {
          const item = Object.assign({}, row);
          searchProps.forEach((key) => {
            item[key] = XEUtils.toValueString(item[key]).replace(
              filterRE,
              (match) => `${match}`
            );
          });
          return item;
        });
      } else {
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
    },
    /* 获取通讯录列表 */
    async getAddrPhoneList () {
      this.addrlstListOptions = [];
      const res = await getAddrPhoneList();
      let dataList = [];
      if (res.rspcode == "00000") {
        for (let i = 0; i < res.data.length; i++) {
          dataList.push(res.data[i]);
        }
      }
      for (let i = 0; i < dataList.length; i++) {
        if (dataList[i].fshare == "1") {
          this.addrlstListOptions.push({
            value: dataList[i].id,
            label: dataList[i].addrname + "(机构共享)",
          });
        } else if (dataList[i].fshare == "2") {
          this.addrlstListOptions.push({
            value: dataList[i].id,
            label: dataList[i].addrname + "(他人共享)",
          });
        } else {
          this.addrlstListOptions.push({
            value: dataList[i].id,
            label: dataList[i].addrname,
          });
        }
      }
    },
    // 回到第一页搜索
    async getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.addrlstChange();
    },
    /* 选择事件 */
    async addrlstChange () {
      this.loading = true;
      if (this.detailModel.addrlst == "") {
        this.loading = false;
        return;
      }
      let params = {};
      // params.pageno = this.tablePage.currentPage;
      // params.pagesize = this.tablePage.pageSize;
      params.grpid = this.detailModel.addrlst;
      const res = await getaddrInfo(params);
      if (res.rspcode == "00000") {
        this.allTableData = deepClone(res.data);
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
        // this.tableData = res.data;
        this.totalResult = parseInt(res.totalnum);
      }
      this.loading = false;
    },
    /* 切换页数事件 */
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.addrlstChange();
    },
    /* checkbox 选单事件 */
    selectChangeEvent () {
      this.selectSubsUserData = this.$refs.addrTable.getCheckboxRecords();
    },
    /* 将通讯录的号码加入接收号码框 */
    addrlstPhone: function () {
      let phonelist = "";
      /*判断当前有无选择通讯录列表*/
      if (this.detailModel.addrlst == "") {
        this.$message.error("请选择通讯录！");
        return;
      }
      /*获取全部table里面data的数据*/
      let allData = this.tableData;
      if (allData.length <= 0) {
        this.$message.error("该通讯录无号码！");
        return;
      }
      /*判断当前选择的通讯录列表是否为空*/
      let selectData = this.selectSubsUserData;
      if (selectData.length <= 0) {
        this.$message.error("请选择该通讯录的号码！");
        return;
      }
      // for (let i = 0; i < selectData.length; i++) {
      //   phonelist += selectData[i].phone + ",";
      // }

      // 修改电话为空的bug add by zhy 20230628
      for (let i = 0; i < selectData.length; i++) {
        phonelist += selectData[i].phone;
        if (i < selectData.length - 1) {
          phonelist += ",";
        }
      }
      /* 向父组件传值 */
      this.$emit("phonelistchange", phonelist);
      this.close();
    },
    /* 回到第一页搜索 */
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getAddrPhoneList();
    },
  },
};
</script>

<style scoped>
</style>