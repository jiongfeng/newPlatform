<template>
  <div>
    <el-dialog title="内容模板"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
               top="5vh"
               width="60%">
      <el-form label-width="70px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="所有者">
              <el-select v-model="detailModel.custno"
                         filterable
                         clearable
                         placeholder="请选择">
                <el-option v-for="item in custListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="模板编号">
              <el-input v-model="detailModel.tplno"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="模板内容">
              <el-input v-model="detailModel.conttpl"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <div>
            <vxe-toolbar :custom="{ immediate: true }"
                         export
                         ref="xToolbar"
                         :refresh="{ query: getDataFirstPage }">
              <template v-slot:buttons>
                <el-button type="primary"
                           icon="fa fa-search"
                           size="mini"
                           style="margin-left: 2%"
                           @click="getDataFirstPage">搜索</el-button>
                <el-button type="primary"
                           size="mini"
                           @click="selectSend">选择发送</el-button>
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
                       ref="bconttplTable"
                       :export-config="{}"
                       :row-id="rowId"
                       empty-text="暂无数据"
                       :data="tableData"
                       v-loading="loading"
                       @checkbox-change="selectChangeEvent"
                       @checkbox-all="selectChangeEvent">
              <vxe-table-column v-for="(column, index) in tableColumnList"
                                :key="index"
                                v-bind="column">
                <template v-slot="{ row }"
                          v-if="column.field == 'custno'">
                  <span v-if="row.custno == '*'">*-所有账号</span>
                  <span v-else>{{ custnoFormatter(row.custno) }}</span>
                </template>
                <template v-slot="{ row }"
                          v-else-if="column.field == 'tplno'">
                  <span>{{ row.tplno }} - {{ row.tplnm }}</span>
                </template>
                <template v-slot="{ row }"
                          v-else-if="column.field == 'conttpl'">
                  <span>{{ getInfoWithShowConttpl(row.conttpl) }}</span>
                </template>
              </vxe-table-column>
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
            <el-button style="float: right"
                       @click="close">关闭</el-button>
          </el-row>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import XEUtils from "xe-utils";
import { getBconttplList, getCustomerList } from "@/api/smssending.js";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import {
  getTplPrmList,
} from "@/api/TemplateContent/bconttpl";

export default {
  name: "bconttpl-dialog",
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
        this.detailModel.custno = ''
        this.detailModel.noprm = ''
        this.detailModel.tplno = ''
        this.detailModel.conttpl = ''
        this.selectData = []
        await this.getTplPrmList();
        await this.getBconttplList();
        await this.getCustomerList();
      }
    },
  },
  computed: {
    custnoFormatter () {
      const map = new Map();
      this.custListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //获取code对应的name
    getPrmNameByCode (code) {
      const map = new Map();
      this.btplPrmList.forEach(item => {
        map.set(item.code, item.name);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
  },
  data () {
    let that = this;
    return {
      detailModel: {
        custno: "",
        tplno: "",
        conttpl: "",
        noprm: "Y",
      },
      custListOptions: [],
      searchVal: "",
      tableColumnList: [
        { field: "", type: "checkbox", width: 40 },
        {
          field: "custno",
          title: "所有者",
        },
        { field: "tplno", title: "模板编号/标题" },
        { field: "conttpl", title: "模板内容" },
      ],
      rowId: "uid",
      selectData: [],
      allTableData: [],
      tableData: [],
      loading: false,
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      btplPrmList: []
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
        const searchProps = ["custno", "tplno", "status"];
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
    /* 获取短信模板列表 */
    async getBconttplList () {
      this.loading = true;
      let params = {};
      params.custno = this.detailModel.custno;
      if (this.detailModel.custno == "*") params.custno = "";
      params.tplno = this.detailModel.tplno;
      params.conttpl = this.detailModel.conttpl;
      params.noprm = this.detailModel.noprm;
      const res = await getBconttplList(params);
      if (res.rspcode == "00000") {
        this.allTableData = deepClone(res.data);
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
        this.totalResult = parseInt(res.totalnum);
      }
      this.loading = false;
    },
    /* 切换页数事件 */
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getBconttplList();
    },
    /* 获取所有者列表 */
    async getCustomerList () {
      this.custListOptions = [];
      const res = await getCustomerList();
      let dataList = [];
      if (res.rspcode == "00000") {
        for (let i = 0; i < res.data.length; i++) {
          dataList.push(res.data[i]);
        }
      }
      for (let i = 0; i < dataList.length; i++) {
        this.custListOptions.push({
          value: dataList[i].custno,
          label: dataList[i].custno + "-" + dataList[i].custname,
        });
      }
      this.custListOptions.unshift({ value: "*", label: "*-所有账号" });
    },
    getInfoWithShowConttpl (value) {
      let regex = /\{\{(.| )+?\}}/g;
      let codeList = value.match(regex);
      let contTpl = value;
      if (codeList) {
        for (let i = 0; i < codeList.length; i++) {
          let code = codeList[i].replace("{{", "").replace("}}", "");
          contTpl = contTpl.replace(
            codeList[i],
            "{{" + this.getPrmNameByCode(code) + "}}"
          );
        }
      }
      return contTpl;
    },
    //获取模板参数列表
    async getTplPrmList () {
      let list = this.btplPrmList;
      list.splice(0, list.length);
      // let list = []
      let params = {};
      params.state = "0";
      await getTplPrmList(paramsToFormData(params))
        .then(async (res) => {
          if (res.rspcode === "00000") {
            let data = res.data;
            for (let i = 0; i < data.length; i++) {
              let option = {
                code: data[i].prmcode,
                name: data[i].prmnm,
                express: data[i].prmval,
                remark: data[i].remark,
              };
              list.push(option);
            }
          }
          this.btplPrmList = list;
        })
        .catch((err) => {
          this.btplPrmList = [];
        });
    },
    /* 回到第一页搜索 */
    getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getBconttplList();
    },
    /* checkbox 选单事件 */
    selectChangeEvent () {
      this.selectData = this.$refs.bconttplTable.getCheckboxRecords();
    },
    /* 选择发送 */
    selectSend: function () {
      let selctContent = "";
      /*判断当前有无选择模板*/
      if (this.selectData.length <= 0) {
        // toastr.error("请选择内容模板！");
        this.$message.error("请选择内容模板！");
        return;
      }
      if (this.selectData.length > 1) {
        // toastr.error("每次只能操作一条记录！");
        this.$message.error("每次只能操作一条记录！");
        return;
      }
      for (let i = 0; i < this.selectData.length; i++) {
        selctContent = this.selectData[i].conttpl;
      }
      /* 向父组件传值 */
      this.$emit("contentchange", selctContent);
      this.close();
    },
  },
};
</script>

  <style scoped>
</style>
