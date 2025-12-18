<template>
  <el-dialog title="请选择机构"
             :visible="visible"
             @close="close"
             width="50%"
             :close-on-click-modal="false"
             style="margin-top: -10vh;">
    <div style="overflow: auto;max-height: 500px;">
      <div class="institution">
        <el-input placeholder="输入您想搜索的机构"
                  v-model="entpnoVlue">
        </el-input>
        <!-- <el-select v-model="entpNm"
                   style="width: 100%;"
                   suffix-icon=""
                   :options="options"
                   placeholder=""
                   disabled>
        </el-select> -->
        <el-tree :data="datalist"
                 :default-expanded-keys="['E0001']"
                 :load="loadNode"
                 :props="defaultProps"
                 @check-change="checkChgTree"
                 accordion
                 check-strictly
                 highlight-current
                 lazy
                 node-key="entpid"
                 :filter-node-method="filterNode"
                 ref="entpTree"
                 show-checkbox
                 style="max-height: 320px;overflow:auto">
        </el-tree>
        <!-- <el-tree :data="datalist"
                 :default-expanded-keys="['E0001']"
                 :props="defaultProps"
                 @check-change="checkChgTree"
                 check-strictly
                 highlight-current
                 node-key="entpid"
                 ref="entpTree"
                 :filter-node-method="filterNode"
                 show-checkbox
                 style="max-height: 320px;overflow:auto"> -->
        <!-- </el-tree> -->
      </div>
      <div style="margin-top: 50px;float: right;">
        <el-button @click="close">取 消</el-button>
        <el-button @click="chgEntp"
                   type="primary">确 定</el-button>
      </div>
    </div>
  </el-dialog>
</template>
<script>
import { getEntpNo, getEntpNoChildLst } from "@/api/commonApi"
import { getEntpList } from "@/api/account";
export default {
  name: "institution-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  data () {
    return {
      databadle: {
        children: 'children',
        label: 'label'
      },
      datalist: [{
        id: 1,
        label: '',
        children: []
      }],
      entpNm: '',
      options: [],
      adds: [],
      loading: true,
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      entpid: '',
      entpnoVlue: '',
    };
  },
  mounted () {

  },
  watch: {
    entpnoVlue (val) {
      this.$refs.entpTree.filter(val);
    },
    visible (value, oldVal) {
      if (value) {
        this.entpnoVlue = ''
        this.getEntpNo()
        this.getEntpNolist()
      }
    }
  },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取列表 add by zhy 20230704
    async getEntpNolist () {
      // await getEntpList().then(res => {
      //   this.datalist[0].children = res
      // })

      //实现全部加载机构 add by zhy 20231031
      // await getEntpList().then(res => {
      //   const matchingItems = []
      //   res.data.forEach((item, index) => {
      //     if (this.datalist[0].entpid == item.pentpno) {
      //       this.datalist[0].children.push(item)
      //       item.children = []
      //       item.label = item.entpid + '-' + item.entpname
      //     }
      //     else {
      //       matchingItems.push(item)
      //     }
      //   })
      //   matchingItems.forEach((item, index) => {
      //     this.datalist[0].children.forEach((el, ex) => {
      //       if (el.entpid == item.pentpno) {
      //         item.children = []
      //         item.label = item.entpid + '-' + item.entpname
      //         el.children.push(item)
      //       }
      //     })
      //   })
      // })
    },
    //过滤操作
    filterNode (value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    //加载子节点add by zhy 20230705
    loadNode (node, resolve) {
      var vm = this;
      // 禁用点击事件
      if (node.level === 0) {
        return resolve(vm.datalist);
      } else {
        let params = {}
        if (node.data.entpid) {
          params.entpno = node.data.entpid
        } else {
          params.entpno = node.data.value
        }
        getEntpNoChildLst(params).then(rsp => {
          if (rsp.rspcode === "00000") {
            var nodeData = rsp.data;

            for (var i = 0; i < nodeData.length; i++) {
              if (nodeData[i].status === "0") {
                nodeData[i].label = nodeData[i].entpid + '-' + nodeData[i].entpname;
              } else {
                nodeData[i].label = nodeData[i].entpid + '(已停用)' + '-' + nodeData[i].entpname;
              }
            }
            // 启用点击事件
            return resolve(nodeData);
          }
          // else {
          //   /* 弹出框提示错误 */
          //   this.$message.error(rsp.rspmsg);
          //   return fasle;
          // }
        })
      }
    },
    //确定 add by zhy 20230705
    chgEntp () {
      const checkedNodes = this.$refs.entpTree.getCheckedNodes();
      if (checkedNodes.length !== 0) {
        this.entpNm = checkedNodes[0].label
      } else {
        this.entpNm = ''
      }
      this.$emit('selected-items', this.entpNm);
      this.$emit("update:visible", false);
    },

    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
      })
    },
    // 选择框变化事件
    checkChgTree (data, checked, node) {
      // 取消之前选中的节点的勾选状态
      const checkedNodes = this.$refs.entpTree.getCheckedNodes();

      if (checked) {
        // 取消之前选中的节点的勾选状态
        checkedNodes.forEach((item) => {
          this.$refs.entpTree.setChecked(item, false);
        });

        // 设置当前节点为选中状态
        this.$refs.entpTree.setChecked(data, true);

        this.entpid = data.entpid;
        this.entpNm = data.label;
      } else {
        // 取消当前节点的勾选状态
        this.$refs.entpTree.setChecked(data, false);
        this.entpNm = ''
      }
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
.institution .el-tree-node__content {
  line-height: 36px;
  height: 36px;
  cursor: pointer;
}
.institution .el-input__suffix {
  display: none !important;
}
</style>