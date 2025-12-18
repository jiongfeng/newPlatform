<template>
  <div>
    <el-dialog
      title="定时短信详情"
      :visible="visible"
      @close="close"
      top="5vh"
      width="60%"
    >
      <el-form label-width="100px" :model="formModel" ref="formModel">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发送账号" prop="custno">
              <el-select v-model="formModel.custno" disabled style="width: 80%">
                <el-option
                  v-for="item in showModel.custList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="信息产品" prop="prdtid">
              <el-select v-model="formModel.prdtid" disabled style="width: 80%">
                <el-option
                  v-for="item in showModel.prdtTypeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发送时间">
              <el-input
                disabled
                style="width: 80%"
                :value="sndtime"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="起止时间">
              <el-input disabled style="width: 80%" :value="rcytime"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="接收号码" prop="phone">
              <el-input
                type="textarea"
                :rows="4"
                v-model="formModel.phone"
                disabled
                style="width: 92%"
              >
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="短信内容" prop="content">
              <el-input
                type="textarea"
                :rows="4"
                placeholder="【签名】信息内容"
                v-model="formModel.content"
                disabled
                style="width: 92%"
              >
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态" prop="state">
              <el-input
                disabled
                v-model="formModel.state"
                style="width: 80%"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="任务号" prop="taskno">
              <el-input
                disabled
                v-model="formModel.taskno"
                style="width: 80%"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="创建时间" prop="cretime">
              <el-input
                disabled
                v-model="formModel.cretime"
                style="width: 80%"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最后更新时间" prop="lasttime">
              <el-input
                disabled
                v-model="formModel.lasttime"
                style="width: 80%"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="已发送条数" prop="sndcnt">
              <el-input
                disabled
                v-model="formModel.sndcnt"
                style="width: 80%"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="总条数" prop="ttlcnt">
              <el-input
                disabled
                v-model="formModel.ttlcnt"
                style="width: 80%"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input
                type="textarea"
                v-model="formModel.remark"
                :rows="1"
                disabled
                style="width: 92%"
              >
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import {
  getCustList,
  getPrdtList,
  getRcySmsDtl,
} from "@/api/smssending.js";

export default {
  name: "rcysmsdtl-dialog",
  props: {
    visible: {
      type: Boolean,
      default() {
        return false;
      },
    },
    taskno: {
      type: String,
      default() {
        return "0";
      },
    },
  },
  watch: {
    async visible(value, oldVal) {
      if (value) {
        await this.getRcySmsDtl(this.taskno);
      }
    },
  },
  computed: {
    /* 发送时间 */
    sndtime: function () {
      let str = "每";
      switch (this.formModel.frcyl) {
        case "Y":
          str += "年";
          break;
        case "M":
          str += "月";
          break;
        case "N":
          str += "月最后一天";
          break;
        case "W":
          str += "周";
          break;
        case "D":
          str += "天";
          break;
        default:
          str += "";
          break;
      }
      switch (this.formModel.frcyl) {
        case "Y":
          str +=
            this.formModel.wkmon +
            "月" +
            this.formModel.wkday +
            "日" +
            this.formModel.wkhour +
            ":" +
            this.formModel.wkmin;
          break;
        case "M":
          str +=
            this.formModel.wkday +
            "日" +
            this.formModel.wkhour +
            ":" +
            this.formModel.wkmin;
          break;
        case "W":
          const wkday = this.formModel.wkday == 0 ? 7 : this.formModel.wkday;
          str += wkday + this.formModel.wkhour + ":" + this.formModel.wkmin;
          break;
        case "N":
        case "D":
          str += this.formModel.wkhour + ":" + this.formModel.wkmin;
          break;
        default:
          str += "";
      }
      return str;
    },
    /* 起止时间 */
    rcytime: function () {
        let rcytime = this.formModel.rcylbg+' 至 '+this.formModel.rcyled;
        return rcytime;
    }
  },
  data() {
    return {
      formModel: {
        custno: "",
        prdtid: "",
        phone: "",
        content: "",
        state: "",
        taskno: "",
        cretime: "",
        lasttime: "",
        sndcnt: "",
        ttlcnt: "",
        remark: "",
        rcylbg: "",
        rcyled: "",
        wkmon: "1",
        wkday: "1",
        wkhour: "0",
        wkmin: "0",
        frcyl: "Y", //循环周期 Y-年  M-月初  W-月末  W-周  D-天
        phfile: "",
        type: "",
        defbat: "",
        timing: "1", //是否定时发送 add by hxl 20190731
      },
      showModel: {
        custList: [],
        prdtTypeOptions: [],
      },
    };
  },
  mounted() {
    this.getCustList();
    this.getPrdtList();
  },
  methods: {
    /* 关闭弹窗事件 */
    close() {
      this.$emit("update:visible", false);
    },
    /* 获取短信账号列表 */
    async getCustList() {
      let list = [];
      const res = await getCustList();
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({
          value: data[i].custno,
          label: data[i].custno + "-" + data[i].custname,
        });
      }
      this.showModel.custList = list;
      return list;
    },
    /* 获取产品列表 */
    async getPrdtList() {
      let list = [];
      let params = {};
      params.custno = this.formModel.custno;
      const res = await getPrdtList(params);
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({
          value: data[i].prdtid,
          label: data[i].prdtid+'-'+data[i].prdtname,
        });
      }
      this.showModel.prdtTypeOptions = list;
      return list;
    },
    /* 获取定时短信详情 */
    async getRcySmsDtl() {
      const res = await getRcySmsDtl({ taskno: this.taskno });
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        for (let p in this.formModel) {
          if (res[p]) {
            this.formModel[p] = res[p];
          }
        }
        if (this.formModel.state == '0') {
            this.formModel.state = "启用"
        } else if (this.formModel.state == '1') {
            this.formModel.state = "停用"
        }
      }
    },
  },
};
</script>

<style scoped>
</style>