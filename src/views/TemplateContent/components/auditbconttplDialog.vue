<template>
  <div>
    <el-dialog title="模板审核"
               :visible="visible"
               @close="close"
               width="50%"
               :close-on-click-modal="false"
               top="10vh">
      <el-form :model="formModel"
               ref="formModel"
               label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="模板编号"
                          prop="tplno">
              <el-input v-model="formModel.tplno"
                        disabled
                        style="width: 80%"></el-input>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12">
            <el-form-item label="归属账号" prop="custno">
              <el-select
                v-model="formModel.custno"
                clearable
                placeholder="请选择"
                disabled
                style="width: 80%"
              >
                <el-option
                  v-for="item in customerListOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <!-- <el-form-item label="归属机构"
                          prop="Branch">
              <el-select v-model="formModel.Branch"
                         clearable
                         placeholder="请选择"
                         disabled
                         style="width: 80%">
                <el-option v-for="item in customerListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item> -->
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="模板名称"
                          prop="tplnm"
                          required>
              <el-input v-model="formModel.tplnm"
                        disabled
                        style="width: 92%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="模板内容"
                          prop="conttpl"
                          required>
              <el-input type="textarea"
                        :autosize="{ minRows: 2, maxRows: 5 }"
                        v-model="formModel.conttpl"
                        disabled
                        style="width: 92%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="内容示例"
                          prop="example">
              <el-input type="textarea"
                        :autosize="{ minRows: 2, maxRows: 5 }"
                        v-model="formModel.example"
                        disabled
                        style="width: 92%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注/驳回"
                          prop="remark">
              <el-input v-model="formModel.remark"
                        style="width: 92%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="text-align: right">
          <!-- 底下的按钮 -->
          <el-button type="primary"
                     @click="auditOk">
            <span class="fa fa-check-circle-o"
                  aria-hidden="true"></span>通过
          </el-button>
          <el-button type="primary"
                     @click="auditFail">
            <span class="fa fa-times-circle-o"
                  aria-hidden="true"></span>驳回
          </el-button>
          <el-button @click="close">
            关闭
          </el-button>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import {
  getbconttpldtl,
  getTplPrmList,
  auditOk,
  auditFail,
} from "@/api/TemplateContent/bconttpl";

export default {
  name: "auditbconttpl-dialog",
  components: {},
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    id: {
      type: String,
      default () {
        return "0";
      },
    },
  },
  watch: {
    // 弹框显示、关闭时的操作
    async visible (value, oldVal) {
      if (value) {
        this.formModel = {
          ...this.formModel,
          tplno: "",
          custno: "",
          tplnm: "",
          conttpl: "",
          example: "",
          remark: "",
          Branch: "", //归属机构 add by zhy 20230718
        }
        await this.getTplPrmList()
        await this.getInfo();
      }
    },
  },
  data () {
    return {
      formModel: {
        tplno: "",
        custno: "",
        tplnm: "",
        conttpl: "",
        example: "",
        remark: "",
        Branch: "", //归属机构 add by zhy 20230718
      },
      customerListOptions: [{ value: "*", label: "*-所有机构" }],
      btplPrmList: [],
    };
  },
  async mounted () { },
  methods: {
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取单条信息
    async getInfo () {
      let params = {};
      params.tplid = this.id;
      const res = await getbconttpldtl(paramsToFormData(params));
      if (res.rspcode == "00000") {
        this.formModel.tplno = res.tplno;
        // this.formModel.custno = res.custno;
        this.formModel.Branch = res.Branch;
        this.formModel.tplnm = res.tplnm;
        this.formModel.example = res.example;
        this.formModel.conttpl = this.getInfoWithShowConttpl(res.conttpl);
        // this.formModel.conttpl = res.conttpl
      }
    },
    //通过
    async auditOk () {
      let params = {};
      params.tplid = this.id;
      params.reason = this.formModel.remark;
      const res = await auditOk(paramsToFormData(params));
      if (res.rspcode == "00000") {
        this.$message.success("审核通过")
        this.close();
        this.$emit("get-data");
      }
    },
    //驳回
    async auditFail () {
      if (this.formModel.remark == "") {
        this.$message.error("请输入驳回理由");
        return;
      }
      let params = {};
      params.tplid = this.id;
      params.reason = this.formModel.remark;
      const res = await auditFail(paramsToFormData(params));
      if (res.rspcode == "00000") {
        this.close();
        this.$emit("get-data");
      }
    },
    //展示模板内容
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
    //获取code对应的name
    getPrmNameByCode (code) {
      for (let i = 0; i < this.btplPrmList.length; i++) {
        if (this.btplPrmList[i].code === code) {
          return this.btplPrmList[i].name;
        }
      }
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
  },
};
</script>