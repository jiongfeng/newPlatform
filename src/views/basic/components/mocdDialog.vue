<template>
  <el-dialog :title="detailModel.type == 'add'? '新增上行代码': detailModel.type == 'update'? '编辑上行代码': '浏览上行代码'"
             :visible="visible"
             top="15vh"
             :close-on-click-modal="false"
             @close="close">
    <el-form :model="detailModel"
             :rules="rules"
             ref="detailModel"
             v-loading="loading"
             label-width="100px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="上行内容"
                        prop="cont">
            <el-input v-model="detailModel.cont"
                      size="small"
                      style="width:80%"
                      :disabled="detailModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="上行名称"
                        prop="cont">
            <el-input style="width:80%"
                      size="small"
                      :disabled="detailModel.type == 'readOnly'"
                      v-model="detailModel.cdnm"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="分发地址"
                        prop="dspaddr">
            <el-input v-model="detailModel.dspaddr"
                      style="width:80%"
                      :disabled="detailModel.type == 'readOnly'"
                      size="small"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="分发协议"
                        prop="protocol">
            <el-select placeholder="请选择"
                       size="small"
                       style="width:80%"
                       :disabled="detailModel.type == 'readOnly'"
                       v-model="detailModel.protocol">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in protocolListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>

      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="发送通道">
            <el-select clearable
                       filterable
                       size="small"
                       style="width:80%"
                       placeholder="请选择"
                       :disabled="detailModel.type == 'readOnly'"
                       v-model="detailModel.chnlno">
              <el-option :key="item.value"
                         :label="item.value +'-'+ item.servno"
                         :value="item.value"
                         v-for="item in channelListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="运营商">
            <el-select clearable
                       filterable
                       size="small"
                       placeholder="请选择"
                       style="width:80%"
                       :disabled="detailModel.type == 'readOnly'"
                       v-model="detailModel.teletp">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in teletpOption">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="号码省份"
                        prop="province">
            <el-select clearable
                       filterable
                       size="small"
                       placeholder="请选择"
                       style="width: 80%;"
                       :disabled="detailModel.type == 'readOnly'"
                       v-model="detailModel.province">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in provinceOption">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态">
            <el-radio-group v-model="detailModel.state"
                            :disabled="detailModel.type == 'readOnly'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注"
                        prop="remark"
                        style="width: 100%;">
            <el-input type="textarea"
                      size="small"
                      :disabled="detailModel.type == 'readOnly'"
                      v-model="detailModel.remark"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('detailModel')"
                 v-if="detailModel.type == 'add'"
                 :disabled="showModel.loading">
        重置
      </el-button>
      <el-button type="primary"
                 @click="submitForm('detailModel')"
                 v-if="detailModel.type != 'readOnly'"
                 :disabled="showModel.loading">
        保存
      </el-button>
      <el-button type="primary"
                 @click="detailModel.type = 'update'"
                 v-if="detailModel.type == 'readOnly'"
                 :disabled="showModel.loading">
        编辑
      </el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import { getDetailMoCD, saveAddMoCD } from "@/api/basicSetting";
import { getChnlNoLst } from "@/api/commonApi";

export default {
  name: "mocd-dialog",
  props: ['visible', 'id', 'teletpOptions', 'provinceOptions'],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.$nextTick(() => {
          this.resetForm('detailModel')
        })
        await this.GetChnlNoLst()
        this.teletpOption = this.teletpOptions
        this.provinceOption = this.provinceOptions
        if (this.id != "0") {
          this.detailModel.type = "readOnly";
          await this.getInfo(this.id)
        } else {
          this.detailModel.type = "add";
        }
      }
    }
  },
  mounted () {
  },
  data () {
    return {
      detailModel: {
        id: '0',
        cont: '',
        grp: '',
        lasttime: '',
        state: '0',
        type: 'add',
        cdnm: '',
        dspaddr: '',
        protocol: '',
        dspport: '',
        chnlno: '',
        teletp: '',
        province: '',
        remark: '',
      },
      protocolListOptions: [
        { value: '1', label: '解约' },
        { value: '2', label: '签约查询' },
        { value: '3', label: '余额查询' },
        { value: '4', label: '解除退订名单' }
      ], //分发协议列表 add by zhy 20230719
      channelListOptions: [], //发送通道列表 add by zhy 20230719
      teletpOption: [], // 运营商列表 add by zhy 20230719
      provinceOption: [], //号码省份 add by zhy 20230719
      showModel: {
        /* 状态 */
        stateOptions: [
          { value: '0', label: '启用' },
          { value: '1', label: '停用' }
        ],
        //分组类型
        grpOptions: [
          { value: '1', label: '退订' },
          { value: '2', label: '骂人语言' },
          { value: '3', label: '咨询语言' },
        ],
        loading: false
      },
      loading: false,
      rules: {
        cont: [
          { required: true, message: '请输入上行内容', trigger: 'blur' },
          { min: 0, max: 20, message: '请输入1~20个字符', trigger: 'blur' }
        ],
        grp: [
          { required: true, message: '请选择分组类型', trigger: 'change' }
        ],
        state: [
          { required: true, message: '请选择状态类型', trigger: 'change' }
        ],
        cdnm: [
          { required: true, message: '请输入上行名称', trigger: 'blur' },
          { min: 0, max: 40, message: '请输入1~40个字符', trigger: 'blur' },
        ],
        dspaddr: [
          { required: true, message: '请输入分发地址', trigger: 'blur' },
          {
            pattern: /(?:(?:https?|ftp|file):\/\/|www\.|ftp\.)(?:\([-A-Za-z0-9+&@#/%=~_|$?!:,.]*\)|[-A-Za-z0-9+&@#/%=~_|$?!:,.])*(?:\([-A-Za-z0-9+&@#/%=~_|$?!:,.]*\)|[A-Za-z0-9+&@#/%=~_|$])/,
            message: '只能输入地址格式',
            trigger: 'blur'
          },
        ],
        protocol: [
          { required: true, message: '请输入分发协议', trigger: 'blur' },
        ],
        remark: [
          { min: 0, max: 250, message: '请输入1~250个字符', trigger: 'blur' }
        ]
      },
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    //重置
    resetForm (formName) {
      this.$refs[formName].resetFields();
      this.detailModel.cdnm = ''
      this.detailModel.teletp = ''
      this.detailModel.chnlno = ''
    },
    //表单验证
    submitForm (formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.save()
        } else {
          this.$message.error('验证错误')
          return false;
        }
      });
    },
    //保存
    async save () {
      const res = await saveAddMoCD(paramsToFormData(this.detailModel))
      if (res.rspcode === '00000') {
        this.$message({ message: '保存成功', type: 'success' })
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    //详情
    async getInfo (uid) {
      this.loading = true
      const edit = await getDetailMoCD(paramsToFormData({ id: uid }))
      if (edit.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        for (let p in this.detailModel) {
          if (edit[p]) {
            this.detailModel[p] = edit[p];
          }
        }
      }
      this.loading = false
    },
    // 获取通道列表 add by zhy 20230712
    async GetChnlNoLst () {
      let list = [];
      const res = await getChnlNoLst();

      if (res.rspcode === "00000") {
        for (let i = 0; i < res.data.length; i++) {
          let status = ''
          if (res.data[i].state == '1') {
            status = '(已停用)'
          } else {
            status = ''
          }
          list.push({
            value: res.data[i].chnlno,
            label: res.data[i].chnlno + "-" + res.data[i].chnlname + status,
            servno: res.data[i].servno
          });
        }
        this.channelListOptions = list;
      }
    },
  }
}
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
</style>
