<template>
  <el-dialog title="详细"
             :visible="visible"
             @close="close"
             width="60%"
             :close-on-click-modal="false"
             style="margin-top: -10vh">
    <el-form label-position="right"
             label-width="100px"
             :model="detailModel"
             v-loading="loading"
             ref="addupform">
      <div>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="短信标识">
              <el-input disabled
                        v-model="detailModel.MsgId"
                        size="small"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="目的号码">
              <el-input disabled
                        size="small"
                        v-model="detailModel.Phone"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="短信内容">
              <el-input type="textarea"
                        v-model="detailModel.Content"
                        :autosize="{ maxRows: 10 }"
                        disabled></el-input>
              <div style="display: flex;height: 40px;align-items: center;justify-content: space-between;">
                <span class="blue"
                      style="font-size: 11px;color: #1c84c6;">共{{detailModel.contentLength}}个字符</span>
                <div>
                  <span class="blue"
                        style="float: right;"
                        title="重新发送信息"
                        @click="directTo">
                    <el-button type="primary"
                               size="small"
                               class="btn btn-sm mini butsize btnsas">
                      <i class="fa fa-send"></i>
                    </el-button>
                  </span>
                  <span class="blue"
                        style="float: right; margin-right: 10px;"
                        title="保存为内容模板"
                        @click="contentTemp('detailModel')">
                    <el-button type="primary"
                               size="small"
                               class="btn btn-sm mini butsize btnsas">
                      <i class="fa fa-save"></i>
                    </el-button>
                  </span>
                </div>

              </div>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12">
            <el-form-item label="短信账号">
              <el-input disabled
                        size="small"
                        v-model="detailModel.CustNo"></el-input>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item label="发送机构">
              <el-input disabled
                        size="small"
                        v-model="detailModel.Branch"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品编号">
              <el-input disabled
                        size="small"
                        v-model="detailModel.PrdtId"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="模板编号">
              <el-input disabled
                        size="small"
                        :value="detailModel.tplno"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="短信账号">
              <el-input disabled
                        size="small"
                        :value="detailModel.CustNo"></el-input>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="提交时间">
              <el-input disabled
                        size="small"
                        :value="detailModel.RcvTime"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="用户扩展号">
              <el-input disabled
                        size="small"
                        :value="detailModel.extrano"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="签名">
              <el-input disabled
                        size="small"
                        :value="detailModel.sign"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下行服务号">
              <el-input disabled
                        size="small"
                        v-model="detailModel.ServiceNo"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计费条数">
              <el-input disabled
                        size="small"
                        :value="detailModel.cnt"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计额批次号">
              <el-input disabled
                        size="small"
                        :value="detailModel.cntbat"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计费返还时间"
                          v-if="detailModel.revtime">
              <el-input class="discolour"
                        disabled
                        v-model="detailModel.revtime"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计费返还批次"
                          v-if="detailModel.revcntbat">
              <el-input class="discolour"
                        disabled
                        v-model="detailModel.revcntbat"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发送时间">
              <el-input disabled
                        size="small"
                        v-model="detailModel.SndTime"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发送状态">
              <el-select v-model="detailModel.Status"
                         size="small"
                         placeholder="请选择"
                         disabled>
                <el-option v-for="item in selectOption.statusOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发送通道"
                          v-if="
                detailModel.orichnl != '' &&
                typeof detailModel.orichnl != 'undefined'
              ">
              <el-input v-model="detailModel.chnlno"
                        size="small"
                        disabled
                        style="width: 50%"></el-input>
              <span style="color: red">(原通道:{{ detailModel.orichnl }})</span>
            </el-form-item>
            <el-form-item label="发送通道"
                          v-else>
              <el-input v-model="detailModel.ChnlNo"
                        size="small"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="系统渠道">
              <el-input v-model="detailModel.inchnl"
                        size="small"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="通道序号">
              <el-input disabled
                        size="small"
                        v-model="detailModel.SeqNo"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="回执时间">
              <el-input disabled
                        size="small"
                        v-model="detailModel.RptTime"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态报告"
                          v-if="
                detailModel.ostat != '' &&
                typeof detailModel.ostat != 'undefined'
              ">
              <el-input v-model="detailModel.Stat"
                        disabled
                        size="small"
                        style="width: 50%"></el-input>
              <span style="color: red">(原状态:{{ detailModel.ostat }})</span>
            </el-form-item>
            <el-form-item label="状态报告"
                          v-else>
              <el-input v-model="detailModel.Stat"
                        size="small"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务渠道">
              <el-input v-model="detailModel.BCode"
                        size="small"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="状态报告说明">
              <el-input v-model="StatDetailed"
                        size="small"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="分发状态">
              <el-select v-model="detailModel.dspsts"
                         placeholder="请选择"
                         size="small"
                         disabled>
                <el-option v-for="item in selectOption.dsptchstateOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
              <span title="状态报告重发"
                    v-if="detailModel.Stat != ''"
                    @click="Resend"
                    style="cursor: pointer; margin-left: 15px">
                <i style="color: #409eff"
                   class="el-icon-refresh-right"></i></span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="分发时间">
              <el-input disabled
                        size="small"
                        v-model="detailModel.DspTime"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="接入方式">
              <el-input disabled
                        size="small"
                        v-model="detailModel.IntfIn"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="批次号">
              <el-input disabled
                        size="small"
                        v-model="detailModel.batno"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="请求标识">
              <el-input disabled
                        size="small"
                        v-model="detailModel.reqno"></el-input>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="发送机构">
              <el-input disabled
                        size="small"
                        v-model="detailModel.Branch"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="省份">
              <el-select v-model="detailModel.Province"
                         size="small"
                         placeholder="请选择"
                         clearable
                         disabled>
                <el-option v-for="item in selectOption.provinceOptions"
                           :key="item.value"
                           :label="item.lable"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="法人机构">
              <el-input disabled
                        size="small"
                        :value="detailModel.DeptId"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input type="textarea"
                        v-model="detailModel.Remark"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { getmylist, saveTemplate, resend, reqopen } from "@/api/SMSquery";

export default {
  name: "mtquerydetail-dialog",
  props: ["visible", "acctno", "selectOption", "statOptions", "channelListOptions"],
  watch: {
    visible (value) {
      if (value) {
        this.loading = true
        this.detailModel = {
          ...this.detailModel,
          MsgId: "",
          Phone: "",
          Content: "",
          errdtl: "",
          CustNo: "",
          PrdtId: "",
          RcvTime: "",
          extrano: "",
          cnt: "",
          cntbat: "",
          Status: "",
          SndTime: "",
          ChnlNo: "",
          SeqNo: "",
          inchnl: "",
          RptTime: "",
          DStat: "",
          Stat: "",
          dspsts: "",
          BCode: "", //新增业务渠道参数 add by zhy 20230731
          DspTime: "",
          ServiceNo: "",
          sign: "",
          IntfIn: "",
          Branch: "",
          reqno: "",
          batno: "",
          Remark: "",
          mulext: "",
          revcntbat: "",
          revtime: "",
          rspcode: "",
          failreason: "",
          TeleTp: "",
          Province: "",
          tplno: "",
          CustNo: "",
          CustNo: "",
          // fJnl: "", // 短信类型字段 add by sz 20210913
          SbmtExt: "", // add by hxl 20191203
          RmtIp: "", // 新增远端ip、审核时间、进审原因 add by hxl 20191225
          waittp: "",
          dealtime: "",
          statlst: "", // 长短信状态报告列表 add by zzw 2020/4/9
          seqlst: "", // 长短信通道序号列表 add by zzw 2020/4/9
          tmlst: "", // 手机状态时间列表 add by zzw 2020/4/13
          ostat: "", // 重发前状态报告 add by zzw 2020/4/15
          orichnl: "", // 重发前通道 add by zzw 2020/4/15
          Area: "", // 地市 add by sys 20210413
          DeptId: "", //上级机构 add by zhy 20230713
          contentLength: "", //工几个字符 add by zhy 20230717
        },
          this.myeditinfo();
        this.loading = false
      }
    },
  },
  data () {
    return {
      dialogFormVisible: false,
      detailModel: {
        MsgId: "",
        Phone: "",
        Content: "",
        errdtl: "",
        CustNo: "",
        PrdtId: "",
        RcvTime: "",
        extrano: "",
        cnt: "",
        cntbat: "",
        Status: "",
        SndTime: "",
        ChnlNo: "",
        SeqNo: "",
        inchnl: "",
        RptTime: "",
        DStat: "",
        Stat: "",
        dspsts: "",
        BCode: "", //新增业务渠道参数 add by zhy 20230731
        DspTime: "",
        ServiceNo: "",
        sign: "",
        IntfIn: "",
        Branch: "",
        reqno: "",
        batno: "",
        Remark: "",
        mulext: "",
        revcntbat: "",
        revtime: "",
        rspcode: "",
        failreason: "",
        TeleTp: "",
        Province: "",
        tplno: "",
        // fJnl: "", // 短信类型字段 add by sz 20210913
        SbmtExt: "", // add by hxl 20191203
        RmtIp: "", // 新增远端ip、审核时间、进审原因 add by hxl 20191225
        waittp: "",
        dealtime: "",
        statlst: "", // 长短信状态报告列表 add by zzw 2020/4/9
        seqlst: "", // 长短信通道序号列表 add by zzw 2020/4/9
        tmlst: "", // 手机状态时间列表 add by zzw 2020/4/13
        ostat: "", // 重发前状态报告 add by zzw 2020/4/15
        orichnl: "", // 重发前通道 add by zzw 2020/4/15
        Area: "", // 地市 add by sys 20210413
        DeptId: "", //上级机构 add by zhy 20230713
        contentLength: "", //工几个字符 add by zhy 20230717
      },
      showModel: {
        optmstate: "", // 判断是否是R开头的通道流水号 add by hxl 20191128
      },
      loading: false,
      StatDetailed: "",  // 状态报告翻译
    };
  },
  computed: {
    nxtflw: function () {
      if (!this.detailModel.Stat) return "";
      var nxtflw = "";
      // 先按照运营商匹配
      for (var i = 0; i < this.statOptions.length; i++) {
        var v = this.statOptions[i];
        if (
          this.detailModel.Stat == v.stat &&
          this.detailModel.TeleTp == v.teletp
        ) {
          nxtflw = v.nxtflw;
        }
      }
      // 再直接匹配运营商未分类的
      if (!nxtflw) {
        for (var i = 0; i < this.statOptions.length; i++) {
          var v = this.statOptions[i];
          if (this.detailModel.Stat == v.stat && v.teletp == "0") {
            nxtflw = v.nxtflw;
          }
        }
      }
      return nxtflw;
    },
    // 状态报告列表对应的建议处理方式列表 add by sys 20210525
    nxtflwlst: function () {
      var that = this;
      if (!this.detailModel.statlst) return "";

      var nxtflwlst = [];
      this.detailModel.statlst.split("\n").map(function (value) {
        var tmpNxtflw = "";
        // 先按照运营商匹配
        for (var i = 0; i < that.statOptions.length; i++) {
          var v = that.statOptions[i];
          if (value == v.stat && that.detailModel.TeleTp == v.teletp) {
            tmpNxtflw = v.nxtflw;
          }
        }
        // 再直接匹配运营商未分类的
        if (!tmpNxtflw) {
          for (var i = 0; i < that.statOptions.length; i++) {
            var v = that.statOptions[i];
            if (value == v.stat && v.teletp == "0") {
              tmpNxtflw = v.nxtflw;
            }
          }
        }
        nxtflwlst.push(tmpNxtflw);
        return value;
      });
      return nxtflwlst.join("\n");
    },
  },
  mounted () { },
  methods: {
    // 保存模板
    async contentTemp () {
      var sign = "";
      if (this.detailModel.sign != "") {
        sign = "   签名:" + this.detailModel.sign;
      } else {
        sign = "";
      }
      const formData = new FormData();
      formData.append("custno", this.detailModel.CustNo);
      formData.append("cont", this.detailModel.Content);
      formData.append("tplnm", "短信账号:" + this.detailModel.CustNo + sign);
      formData.append("inchnl", this.detailModel.inchnl);
      formData.append("tplctry", '1');
      formData.append("bcode", this.detailModel.BCode);
      const res = await saveTemplate(formData);
      if (res.rspcode == "00000") {
        this.$message({
          message: "内容模板保存成功",
          type: "success",
        });
      }
      // else {
      //   this.$message.error(res.rspmsg);
      // }
    },
    // 推送状态
    async sndState () {
      const formData = new FormData();
      formData.append("TrxCode", "dspScrdStat");
      formData.append("MsgId", this.detailModel.MsgId);
      const res = await tostate(formData);
      if (res.rspcode == "00000") {
        if (res.HostCode === "000000") {
          this.$message({
            message: "操作成功！",
            type: "success",
          });
        } else {
          this.$message.error(res.HostCode + "-" + res.HostMsg);
        }
      }
      //  else {
      //   this.$message.error(res.rspcode + "-" + res.rspmsg);
      // }
    },
    // 人工补发
    reissSnd () {
      this.$confirm("确定人工补发该条记录吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const formData = new FormData();
          formData.append("TrxCode", "reissSnd");
          formData.append("MsgId", this.detailModel.MsgId);

          const res = await resend(formData);
          if (res.rspcode == "00000") {
            if (res.HostCode === "000000") {
              this.$message({
                message: "操作成功！",
                type: "success",
              });
            } else {
              this.$message.error(res.HostCode + "-" + res.HostMsg);
            }
          }
          // else {
          //   this.$message.error(res.rspcode + "-" + res.rspmsg);
          // }
        })
        .catch(function () { });
    },
    //格式化日期
    formatDateTime (strDate) {
      if (strDate) {
        return strDate.replace(
          /^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/,
          "$1-$2-$3 $4:$5:$6.$7"
        );
      }
      return strDate;
    },
    //关闭按钮
    close () {
      this.$emit("update:visible", false);
    },
    //双击dia数据展示
    async myeditinfo (value) {
      this.loading = true
      const formData = new FormData();
      formData.append("MsgId", this.acctno);
      formData.append("TrxCode", "qryMtInfo");
      const res = await getmylist(formData);
      if (res.rspcode === "00000") {
        if (res.HostCode === "000000") {
          /* 给Vue的Data赋值 */
          this.detailModel.MsgId = res.MsgId;
          this.detailModel.Phone = res.Phone;
          this.detailModel.Content = res.Content;
          this.detailModel.contentLength = res.Content.length;
          this.detailModel.CustNo = res.CustNo;
          this.detailModel.PrdtId = res.PrdtId;
          this.detailModel.RcvTime = this.formatDateTime(res.RcvTime);
          this.detailModel.extrano = res.ExtraNo;
          this.detailModel.cnt = res.Cnt;
          this.detailModel.cntbat = res.cntbat;
          this.detailModel.Status = res.Status;
          this.detailModel.SndTime = this.formatDateTime(res.SndTime);
          if (this.channelListOptions.length > 0) {
            for (var i = 0; i < this.channelListOptions.length; i++) {
              if (res.ChnlNo == this.channelListOptions[i].value) {
                this.detailModel.ChnlNo = res.ChnlNo + '-' + this.channelListOptions[i].servno;
              }
            }
          }
          this.detailModel.SeqNo = res.SeqNo;
          this.detailModel.inchnl = res.InChnl;
          if (res.SeqLst) {
            // 长短信显示多个通道流水号 add by zzw 20200409
            var len = Math.round(res.SeqLst.length / res.Cnt);
            var lst = [];
            for (var i = 0; i < res.Cnt; i++) {
              lst[i] = res.SeqLst.substr(i * len, len);
            }
            this.detailModel.seqlst = lst.join("\n");
          } else {
            this.detailModel.seqlst = "";
          }
          this.detailModel.RptTime = this.formatDateTime(res.RptTime);
          this.detailModel.Stat = res.Stat;
          if(this.detailModel.Stat) {  // add by csm 20250227
            let StatTmp = this.statOptions.filter(item => item.stat == this.detailModel.Stat)
            this.StatDetailed = StatTmp[0].zhdesc
          }
          if (res.StatLst) {
            // 长短信显示多条状态报告 add by zzw 20200409
            this.detailModel.statlst = res.StatLst.replace(/;/g, "\n");
          } else {
            this.detailModel.statlst = "";
          }
          this.detailModel.dspsts = res.DspSts;
          this.detailModel.BCode = res.BCode;
          this.detailModel.DspTime = this.formatDateTime(res.DspTime);
          this.detailModel.Remark = res.Remark;
          this.detailModel.DeptId = res.DeptId;
          this.detailModel.ServiceNo = res.ServiceNo;
          this.detailModel.SbmtExt = res.SbmtExt; // 获取通道发送扩展 add by hxl 20191203
          this.detailModel.sign = res.Sign;
          this.detailModel.IntfIn = res.IntfIn;
          this.detailModel.Branch = res.Branch;
          this.detailModel.reqno = res.ReqNo;
          this.detailModel.batno = res.MulExt;
          this.detailModel.mulext = res.MulExt;
          this.detailModel.TeleTp = res.TeleTp; // 获取运营商参数 add by hxl 20191120
          for (var i = 0; i < this.selectOption.provinceOptions.length; i++) {
            if (this.selectOption.provinceOptions[i].value == res.Province) {
              this.detailModel.Province = this.selectOption.provinceOptions[i].label;
            }
          }
          this.detailModel.rspcode = res.RspCode;
          this.detailModel.failreason = res.FailReason;
          this.detailModel.revtime = this.formatDateTime(res.RevTime);
          this.detailModel.revcntbat = res.RevCntBat;
          this.detailModel.tplno = res.TplNo;
          this.detailModel.CustNo = res.CustNo;
          this.detailModel.RmtIp = res.RmtIp; // 新增远端ip、审核时间、进审原因  add by hxl 20191225
          this.detailModel.waittp = res.WaitTp;
          this.detailModel.dealtime = this.formatDateTime(res.DealTime);
          this.showModel.optmstate = this.detailModel.SeqNo.substr(0, 1); // 获取通道序号首字母 add by hxl 20191128
          if (res.TmLst) {
            // 手机状态时间列表 add by zzw 2020/4/13
            var lst = res.TmLst.split(";");
            var timeLst = [];
            var time,
              date = "";
            lst.forEach(function (element, index) {
              date = new Date(element * 1000);
              // m-d h:i:s 如 03-04 10:01:04
              time =
                (date.getMonth() + 1 < 10
                  ? "0" + (date.getMonth() + 1)
                  : date.getMonth() + 1) +
                "-" +
                (date.getDate() < 10 ? "0" + date.getDate() : date.getDate()) +
                " " +
                (date.getHours() < 10
                  ? "0" + date.getHours()
                  : date.getHours()) +
                ":" +
                (date.getMinutes() < 10
                  ? "0" + date.getMinutes()
                  : date.getMinutes()) +
                ":" +
                (date.getSeconds() < 10
                  ? "0" + date.getSeconds()
                  : date.getSeconds());
              timeLst.push(time);
            });
            this.detailModel.tmlst = timeLst.join("\n");
          } else {
            this.detailModel.tmlst = "";
          }
          this.detailModel.ostat = res.OStat; // 重发前状态报告 add by zzw 2020/4/15
          this.detailModel.orichnl = res.OriChnl; // 重发前通道 add by zzw 2020/4/15
          this.detailModel.Area = res.Area; // 地市 add by sys 20210413
          this.detailModel.errdtl = res.ErrDtl; // 错误信息 add by sys 20210715
          // this.detailModel.fJnl = res.fJnl; //短信类型 add by sz 20210913
          // switch (this.detailModel.fJnl.substr(0, 1)) {
          //   case "0":
          //     this.detailModel.fJnl = "普通短信";
          //     break;
          //   case "1":
          //     this.detailModel.fJnl = "定时短信";
          //     break;
          //   case "3":
          //     this.detailModel.fJnl = "有效时段定时";
          //     break;
          //   default:
          //     this.detailModel.fJnl = "未知类型";
          // }
          // this.dialogFormVisible = true;
          this.$nextTick(() => {
            this.$refs["addupform"].$el.scrollTop = 0;
          });

        } else {
          /* 弹出框提示错误 */
          this.$message({
            showClose: true,
            message: res.HostCode + "-" + res.HostMsg,
            type: "error",
          });

          this.$emit("update:visible", false);
        }
      } else {
        /* 弹出框提示错误 */
        this.$message({
          showClose: true,
          message: res.rspcode + "-" + res.rspmsg,
          type: "error",
        });

        this.$emit("update:visible", false);
      }
      this.loading = false
    },
    // 状态报告重发操作
    Resend () {
      this.$confirm("确定进行状态报告重发操作吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const formData = new FormData();
          formData.append("TrxCode", "redspRpt");
          formData.append("CustNo", this.detailModel.CustNo);
          formData.append("MsgId", this.detailModel.MsgId);
          const res = await reqopen(formData);
          if (res.rspcode === "00000") {
            if (res.HostCode === "000000") {
              this.$message({
                showClose: true,
                message: "操作成功！",
                type: "success",
              });
            } else {
              this.$message({
                showClose: true,
                message: res.HostCode + "-" + res.HostMsg,
                type: "error",
              });
            }
          } else {
            /* 弹出框提示错误 */
            this.$message({
              showClose: true,
              message: res.rspcode + "-" + res.rspmsg,
              type: "error",
            });
          }
        })
        .catch(function () { });
    },
    // 跳转至普通短信发送
    directTo () {
      this.$emit("update:visible", false);
      this.$router.push({
        path: 'sndgnrsms',
        query: {
          msgid: this.detailModel.MsgId,
          Branch: this.detailModel.Branch,
          BCodeL: this.detailModel.BCode
        }
      });
    },
  },
};
</script>

<style scoped>
/deep/ .el-dialog__body {
  padding: 10px 20px;
}

/deep/.el-form-item {
  margin-bottom: 5px;
}
</style>
<style>
.btnsas {
  height: 25px;
  margin-top: 10px;
  width: 25px;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
