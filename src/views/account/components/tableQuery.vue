<template>
  <div class="app-container">
<!--    <div class="icon202112131508">-->
<!--      <el-input v-if="searchShow" size="mini" v-model="input" @change="change" placeholder="搜索"></el-input>-->
<!--    </div>-->
    <div class="icon202112131508">
      <el-button v-if="refreshShow" size="mini" type="info" plain icon="el-icon-refresh" @click="onclick"></el-button>
    </div>
    <div class="icon202112131508">
      <el-dropdown :hide-on-click="false">
        <span class="el-dropdown-link">
          <el-button type="info" size="mini" plain icon="el-icon-s-grid"></el-button>
        </span>
        <el-dropdown-menu slot="dropdown" :class="listsLengh>12 ? 'dropdown20211216':''">
          <el-dropdown-item v-for="(item,index) in lists" :key="index">
            <el-checkbox v-model="item.ispass">{{item.label}}</el-checkbox>
<!--&lt;!&ndash;            <div >&ndash;&gt;-->
<!--              <el-checkbox v-if="item.child === undefined || item.child.length === 0"  v-model="item.ispass">{{item.label}}</el-checkbox>-->
<!--&lt;!&ndash;            </div>&ndash;&gt;-->
<!--            <div v-else v-for="(item1,index1) in item.child" :key="index1">-->
<!--              <el-checkbox  @change="checkbox_change"  v-model="item1.ispass">{{item1.label}}</el-checkbox>-->
<!--            </div>-->
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
<!--    <div class="icon202112131508">-->
<!--      <el-dropdown>-->
<!--        <span class="el-dropdown-link">-->
<!--          <el-button v-if="dowmloadShow" type="info" size="mini" plain icon="el-icon-document-copy" :loading="downloadLoading"></el-button>-->
<!--        </span>-->
<!--        <el-dropdown-menu slot="dropdown">-->
<!--          <el-dropdown-item @click.native="handleDownload('1')">MSC-Excel</el-dropdown-item>-->
<!--          <el-dropdown-item @click.native="handleDownload('2')">CSV</el-dropdown-item>-->
<!--        </el-dropdown-menu>-->
<!--      </el-dropdown>-->
<!--    </div>-->
  </div>
</template>

<script>

  export default {
    name: "tableQuery",
    props: ['searchData', 'lists', 'tableData', 'searchShow', 'refreshShow','dowmloadShow'],
    data() {
      return {
        input: '',
        downloadLoading: false,
        filename: '',
        autoWidth: true,
        bookType: 'xlsx'
      }
    },
    computed: {
      // 多选框的个数
      listsLengh() {
        let count = 0
        for (let i = 0; i < this.lists.length; i++) {
          if (this.lists[i].child === undefined || this.lists[i].child.length === 0) {
            count++
          } else {
            for (let j = 0; j < this.lists[i].child.length; j++) {
              count++
            }
          }
        }
        return count
      },
      // 计算数学，匹配搜索
      filteredArticles: function () {
        let articles_array = this.searchData
        let searchString = this.input

        if (searchString) {
          return articles_array.filter(data => {
            // return Object.keys(data).some(key => {
            //   return String(data[key]).toLowerCase().indexOf(searchString) > -1
            // })
            let isTrue = Object.keys(data).some(key => {
                return String(data[key]).toLowerCase().indexOf(searchString) > -1
              })
            if (isTrue) {
              return data
            } else {
              articles_array = []
            }
          })
        }

        // 返回过来后的数组
        return articles_array
      }
    },
    methods: {
      checkbox_change() {

      },
      change() {
        // if (this.filteredArticles == '') {
        //   this.$emit('searchChange', this.searchData)
        // } else {
        //   this.$emit('searchChange', this.filteredArticles)
        // }
        this.$emit('searchChange', this.filteredArticles)
      },
      onclick() {
        this.$emit('refreshClick', 'click')
      },
      handleDownload(item) {
        // 判断导出格式
        if (item === '1') {
          this.bookType = 'xlsx'
        } else {
          this.bookType = 'csv'
        }
        // 判断导出的表头
        let tHeader = [],filterVal = []
        for (const i in this.lists) {
          if (this.lists[i].ispass) {
            tHeader.push(this.lists[i].label)
            filterVal.push(this.lists[i].value)
          }
        }
        this.downloadLoading = true
        import('@/vendor/Export2Excel').then(excel => {
          const list = this.tableData
          const data = this.formatJson(filterVal, list)
          excel.export_json_to_excel({
            header: tHeader,
            data,
            filename: this.filename,
            autoWidth: this.autoWidth,
            bookType: this.bookType
          })
          this.downloadLoading = false
        })
      },
      formatJson(filterVal, jsonData) {
        if (jsonData == []) {
          return jsonData
        } else {
          return jsonData.map(v => filterVal.map(j => {
            return v[j]
            // if (j === 'timestamp') {
            //   return parseTime(v[j])
            // } else {
            //   return v[j]
            // }
          }))
        }

      }
    }
  }
</script>

<style scoped>
  .app-container{
    padding: 0 0 5px 0;
  }
  .icon202112131508 {
    display: inline-block;
    margin-left: 5px;
  }
  .el-dropdown-link {
    cursor: pointer;
    color: #409EFF;
  }
  .el-icon-arrow-down {
    font-size: 12px;
  }
  .dropdown20211216 {
    height: 400px;
    overflow-y: scroll;
    overflow-x: hidden;
  }
  /*@media screen and (max-height: 500px){*/
  /*  .dropdown20211216 {*/
  /*    height: 500px;*/
  /*    overflow-y: auto;*/
  /*  }*/
  /*}*/
</style>
