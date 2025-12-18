<template>
  <div>
    <el-dialog title="预览并保存"
               :visible="visible"
               @close="close"
               top="5vh"
               :close-on-click-modal="false"
               width="70%">
      <div>
        <vxe-table highlight-hover-row
                   size="mini"
                   border
                   row-key
                   show-overflow
                   stripe
                   round
                   auto-resize
                   ref="xTable"
                   :row-id="rowId"
                   :column-config="{ resizable: true }"
                   :export-config="{}"
                   :tooltip-config="{ theme: 'light' }"
                   empty-text="暂无数据"
                   :data="tableData">
          <vxe-table-column v-for="(column, index) in tableColumnList"
                            :key="index"
                            v-bind="column">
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
        <br />
        <div>
          <span class="red">共需发送短信 {{ sendTotalCount }} 条，预览其中的
            {{ previewCount }} 条</span>
        </div>
        <!-- TODO 位置需要调整 -->
        <el-row :gutter="20">
          <el-button type="primary"
                     style="float: right;margin-right: 10px;"
                     @click="sendSms">保存</el-button>
          <el-button style="float: right;margin-right: 10px;"
                     @click="close">取消</el-button>
        </el-row>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  previewBeforeSend,
  sndRcyCustomSms,
  sndCustomSms,
} from "@/api/smssending.js";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "custmopreview-dialog",
  components: {},
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    snddata: {
      type: [Array, String, Number, Boolean, Object, Date, Function],
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        await this.previewBeforeSend(this.snddata);
      }
    },
  },
  data () {
    return {
      tableColumnList: [
        { field: "phone", title: "手机号码", width: 200 },
        { field: "content", title: "短信内容" },
      ],
      rowId: "uid",
      tableData: [],
      allTableData: [],
      previewList: [],
      previewCount: 0,
      sendTotalCount: 0,
      loading: false,
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
    };
  },
  mouted () { },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /* 发送前预览 */
    async previewBeforeSend () {
        this.loading = true;
      // include all explicitly set properties (allow falsy values like 0 or '0')
      let params = {};
      for (let p in this.snddata) {
        if (Object.prototype.hasOwnProperty.call(this.snddata, p)) {
          params[p] = this.snddata[p];
        }
      }
      // debug in development to help trace missing fields
      if (process.env.NODE_ENV === 'development') {
        console.debug('[cust-preview] params', params);
        console.log('[cust-preview] params', params);
      }
      // Ensure backend-required fields are present (some APIs expect 'status')
      if (!Object.prototype.hasOwnProperty.call(params, 'status')) {
        params.status = '0';
        if (process.env.NODE_ENV === 'development') {
          console.debug('[cust-preview] injected default status=0');
          console.log('[cust-preview] injected default status=0');
        }
      }
      const res = await previewBeforeSend(paramsToFormData(params));
      if (res.rspcode == "00000") {
        if (res.data.length == 0) {
          this.$message.error("无可发送号码，请检查");
          this.$emit("update:visible", false);
          return;
        }
        this.allTableData = deepClone(res.data);
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
        this.previewCount = res.previewnum;
        this.sendTotalCount = res.totalnum;
      }
      this.loading = false;
    },
    /* 切换页数事件 */
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.previewBeforeSend();
    },
    /* 发送短信 */
    async sendSms () {
      // 定制短信
      if (this.snddata.timing != 3) {
        this.snddata.content = this.snddata.content.replace(new RegExp(this.TDMessage, "g"), "")
        // ensure status present before sending
        if (!Object.prototype.hasOwnProperty.call(this.snddata, 'status')) {
          this.snddata.status = '0';
          if (process.env.NODE_ENV === 'development') {
            console.debug('[cust-send] injected default status=0');
            console.log('[cust-send] injected default status=0');
          }
        }
        const res = await sndCustomSms(this.snddata);
        if (res.rspcode == "00000") {
          this.$message.success("提交成功");
          this.$emit("dialogClose");
          this.close();
          //TODO 清空表单
        }
      }
      // 定制定时短信
      else {
        this.snddata.content = this.snddata.content.replace(new RegExp(this.TDMessage, "g"), "")
        const res = await sndRcyCustomSms(this.snddata);
        if (res.rspcode == "00000") {
          this.$message.success("提交成功");
          this.$emit("dialogClose");
          this.close();
          //TODO 清空表单
        }
      }
    },
  },
};
</script>

<style scoped>
</style>
