<template>
  <div>
    <el-dialog title="添加短信产品"
               :visible="visible"
               @close="close"
               width="35%"
               :close-on-click-modal="false"
               custom-class="userProductDialog">
      <el-form :model="searchModel"
               :rules="rules"
               ref="searchModel"
               label-width="100px"
               class="product-ruleForm">
        <el-form-item label="短信账号："
                      prop="custno">
          <el-select clearable
                     placeholder="请选择"
                     v-model="searchModel.custno"
                     size="mini"
                     multiple
                     @change="Custnochange"
                     style="width: 80%;">
            <el-option :key="item.value"
                       :label="item.label"
                       :value="item.value"
                       v-for="item in customerListOptions">
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="短信产品"
                      prop="prdtid">
          <el-select v-model="searchModel.prdtid"
                     filterable
                     multiple
                     clearable
                     placeholder="请选择"
                     @change="PrdtIdchange"
                     :disabled="productId != undefined">
            <el-option v-for="item in productListOptions"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="备注">
          <el-input type="textarea"
                    v-model="searchModel.dealreason"
                    auto-complete="off"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="success"
                   @click="savePurchasePrdt">保存</el-button>
        <el-button @click="$emit('update:visible', false)">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { getUserInfo, adjustallcustall } from "@/api/SMSaccoung/user";
import { adjustsmscount, getuserstat, prodGetList } from "@/api/SMSaccoung/user";
import { GetRandomNum } from "@/utils/tools";
import { getCustNoList } from "@/utils/commonRequests";

export default {
  name: "user-product-dialog",
  props: ['visible', 'id', 'productId'],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.$nextTick(() => {
          this.searchModel.custno = ['*']
          this.searchModel.prdtid = ['*']
          this.searchModel.dealreason = ''
        });
        await this.getUname()
        await this.getprodList()
        await this.GetCustNoList()
      }
    }
  },
  data () {
    return {
      searchModel: {
        custno: ['*'],
        prdtid: ['*'],
        smscnt: 0,
        dealreason: ''
      },
      DealUser: '',
      productListOptions: [],
      isPostPay: true,
      rules: {
        custno: [
          { required: true, message: '请选择短信账号', trigger: 'change' } //下拉框应该用change事件 edit by sys 20200722
        ],
        prdtid: [
          { required: true, message: '请选择产品', trigger: 'change' } //下拉框应该用change事件 edit by sys 20200722
        ],
        dealreason: [
          { required: true, message: '请输入调整原因', trigger: 'blur' },
          { min: 0, max: 20, message: '请输入0~20个字符', trigger: 'blur' },
        ],
        smscnt: [
          { required: true, message: '请输入条数', trigger: 'blur' },
          { min: 0, max: 9, message: '请输入0~9个字符', trigger: 'blur' },
          { pattern: /^-?\d+$/, message: '请输入数字值', trigger: 'blur' }, // 不能输入小数 add by sys 20200924
          { // 后付费表单验证 不许填0以外的数字 add by sys 20200722
            validator: this.prodectSmscntValidator, trigger: 'blur',
          }
        ]
      },
      customerListOptions: []
    }
  },
  methods: {
    close () {
      this.$emit('update:visible', false)
    },
    // 产品条数验证
    prodectSmscntValidator (_rule, value, callback) {
      if (value != 0 && this.isPostPay) {
        callback(new Error('后付费账号，只能输入0'));
      }
      callback();
    },
    savePurchasePrdt () {
      this.$refs['searchModel'].validate(async (valid) => {
        if (valid) {
          let randomValue = GetRandomNum(10000000, 99999999)
          const date = new Date();
          const year = date.getFullYear();
          const month = (date.getMonth() + 1).toString().padStart(2, '0');
          const day = date.getDate().toString().padStart(2, '0');
          const hours = date.getHours().toString().padStart(2, '0');
          const minutes = date.getMinutes().toString().padStart(2, '0');
          const seconds = date.getSeconds().toString().padStart(2, '0');
          const formattedDate = `${year}${month}${day}${hours}${minutes}${seconds}`;
          let orderNo = formattedDate + randomValue
          const formData = new FormData
          formData.append('CustNo', this.searchModel.custno)
          formData.append('PrdtId', this.searchModel.prdtid)
          formData.append('SmsCnt', this.searchModel.smscnt)
          formData.append('OrderNo', orderNo)
          formData.append('DealUser', this.DealUser)
          formData.append('DealReason', this.searchModel.dealreason)
          formData.append('TrxCode', 'incSmsCnt')
          formData.append('FeeStyle', '2')
          await adjustallcustall(formData)
            .then(async res => {
              if (res.rspcode === '00000') {
                this.$message.success('操作成功')
                this.$emit('update:visible', false)
                this.$emit('get-data')
              }
              //  else {
              //   this.$message.error(res.rspmsg)
              // }
            })
        }
      })
    },
    // 获取当前用户用户名
    async getUname () {
      await getuserstat()
        .then(async res => {
          if (res.rspcode === '00000') {
            this.DealUser = res.uname
          }
        })
    },
    // 获取产品
    async getprodList () {
      this.productListOptions = [{ label: '*-所有产品', value: '*' }]
      await prodGetList()
        .then(async res => {
          for (let i = 0; i < res.data.length; i++) {
            if (res.data[i].state === "0") {
              let option = { value: res.data[i].prdtid, label: res.data[i].prdtid + '-' + res.data[i].prdtname };
              this.productListOptions.push(option);
            }
          }
        })
    },
    // 获取短信账号列表
    async GetCustNoList () {
      this.customerListOptions = [{ label: '*-所有账号', value: '*' }]
      const list = await getCustNoList()
      for (let i = 0; i < list.length; i++) {
        let option = { value: list[i].value, label: list[i].label };
        this.customerListOptions.push(option);
      }
    },
    PrdtIdchange (data) {
      if (data.includes('*')) {
        this.searchModel.prdtid = ['*']
      }
    },
    Custnochange (data) {
      if (data.includes('*')) {
        this.searchModel.custno = ['*']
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
