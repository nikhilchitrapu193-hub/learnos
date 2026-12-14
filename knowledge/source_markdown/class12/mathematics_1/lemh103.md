34 MATHEMATICS 



# **Chapter 3** 

## **MATRICES** 

v<sup>**_The essence of Mathematics lies in its freedom. — CANTOR_**</sup> v 

##### **3.1  Introduction** 

The knowledge of matrices is necessary in various branches of mathematics. Matrices are one of the most powerful tools in mathematics. This mathematical tool simplifies our work to a great extent when compared with other straight forward methods. The evolution of concept of matrices is the result of an attempt to obtain compact and simple methods of solving system of linear equations. Matrices are not only used as a representation of the coefficients in system of linear equations, but utility of matrices far exceeds that use. Matrix notation and operations are used in electronic spreadsheet programs for personal computer, which in turn is used in different areas of business and science like budgeting, sales projection, cost estimation, analysing the results of an experiment etc. Also, many physical operations such as magnification, rotation and reflection through a plane can be represented mathematically by matrices. Matrices are also used in cryptography. This mathematical tool is not only used in certain branches of sciences, but also in genetics, economics, sociology, modern psychology and industrial management. 

In this chapter, we shall find it interesting to become acquainted with the fundamentals of matrix and matrix algebra. 

##### **3.2 Matrix** 

Suppose we wish to express the information that Radha has 15 notebooks. We may express it as [15] with the understanding that the number inside [ ] is the number of notebooks that Radha has. Now, if we have to express that Radha has 15 notebooks and 6 pens. We may express it as [15  6] with the understanding that first number inside [ ] is the number of notebooks while the other one is the number of pens possessed by Radha. Let us now suppose that we wish to express the information of possession 

Reprint 2026-27 

MATRICES         35 

of notebooks and pens by Radha and her two friends Fauzia and Simran which is as follows: 

|Radha<br>has<br>15<br>notebooks|and<br>6 pens,|
|---|---|
|Fauzia<br>has<br>10<br>notebooks|and<br>2 pens,|
|Simran<br>has<br>13<br>notebooks|and<br>5 pens.|
|Now this could be arranged in the tabular form as|follows:|
|**Notebooks**|**Pens**|
|Radha<br>15|6|
|Fauzia<br>10|2|
|Simran<br>13|5|
|and this can be expressed as||
|or||
|**Radha**<br>**Fauzia**|**Simran**|
|Notebooks<br>15<br>10|13|
|Pens<br>6<br>2|5|
|which can be expressed as:||





<!-- Start of picture text -->
Now this could be arranged in the tabular form as follows:<br>Notebooks Pens<br>Radha 15 6<br>Fauzia 10 2<br>Simran 13 5<br>and this can be expressed as<br>or<br>Radha Fauzia Simran<br>Notebooks 15 10 13<br>Pens 6 2 5<br>which can be expressed as:<br><!-- End of picture text -->

In the first arrangement the entries in the first column represent the number of note books possessed by Radha, Fauzia and Simran, respectively and the entries in the second column represent the number of pens possessed by Radha, Fauzia and Simran, 

Reprint 2026-27 

36 MATHEMATICS 

respectively. Similarly, in the second arrangement, the entries in the first row represent the number of notebooks possessed by Radha, Fauzia and Simran, respectively. The entries in the second row represent the number of pens possessed by Radha, Fauzia and Simran, respectively. An arrangement or display of the above kind is called a _matrix_ . Formally, we define matrix as: 

**Definition 1** A _matrix_ is an ordered rectangular array of numbers or functions. The numbers or functions are called the elements or the entries of the matrix. 

We denote matrices by capital letters. The following are some examples of matrices: 



In the above examples, the horizontal lines of elements are said to constitute, **_rows_** of the matrix and the vertical lines of elements are said to constitute, **_columns_** of the matrix. Thus A has 3 rows and 2 columns, B has 3 rows and 3 columns while C has 2 rows and 3 columns. 

###### **3.2.1** **_Order of a matrix_** 

A matrix having _m_ rows and _n_ columns is called a matrix of _order m_ × _n_ or simply _m_ × _n_ matrix (read as an _m_ by _n_ matrix). So referring to the above examples of matrices, we have A as 3 × 2 matrix, B as 3 × 3 matrix and C as 2 × 3 matrix. We observe that A has 3 × 2 = 6 elements, B and C have 9 and 6 elements, respectively. 

In general, an _m_ × _n_ matrix has the following rectangular array: 

or A = [ _aij_ ] _m_ × _n_ , 1≤ _i_ ≤ _m_ , 1≤ _j_ ≤ _n i_ , _j_ ∈ N 

Thus the _i_<sup>th</sup> row consists of the elements _ai_ 1, _ai_ 2, _ai_ 3,..., _ain_ , while the _j_<sup>th</sup> column consists of the elements _a_ 1 _j_ , _a_ 2 _j_ , _a_ 3 _j_ ,..., _amj_ , 

In general _aij_ , is an element lying in the _i_<sup>th</sup> row and _j_<sup>th</sup> column. We can also call it as the ( _i_ , _j_ )<sup>th</sup> element of A. The number of elements in an _m_ × _n_ matrix will be equal to _mn_ . 

Reprint 2026-27 

MATRICES         37 

<mark>A</mark><sup>**<mark>Note</mark>**In this chapter</sup> 

1. We shall follow the notation, namely A = [ _aij_ ] _m_ × _n_ to indicate that A is a matrix of order _m_ × _n_ . 

2. We shall consider only those matrices whose elements are real numbers or functions taking real values. 

We can also represent any point ( _x_ , _y_ ) in a plane by a matrix (column or row) as 

⎡⎤ _x_ ⎢⎥ ⎣⎦ _y_<sup>(or [</sup><sup>_x_,</sup><sup>_y_]). For example point P(0, 1) as a matrix representation may be given as</sup> 



Observe that in this way we can also express the vertices of a closed rectilinear figure in the form of a matrix. For example, consider a quadrilateral ABCD with vertices A (1, 0), B (3, 2), C (1, 3), D (–1, 2). 

Now, quadrilateral ABCD in the matrix form, can be represented as 



Thus, matrices can be used as representation of vertices of geometrical figures in a plane. 

Now, let us consider some examples. 

**Example 1** Consider the following information regarding the number of men and women workers in three factories I, II and III 

||**Men workers**|**Women workers**|
|---|---|---|
|I|30|25|
|II|25|31|
|III|27|26|



Represent the above information in the form of a 3 × 2 matrix. What does the entry in the third row and second column represent? 

Reprint 2026-27 

38 MATHEMATICS 

**Solution** The information is represented in the form of a 3 × 2 matrix as follows: 



The entry in the third row and second column represents the number of women workers in factory III. 

**Example 2** If a matrix has 8 elements, what are the possible orders it can have? 

**Solution** We know that if a matrix is of order _m_ × _n_ , it has _mn_ elements. Thus, to find all possible orders of a matrix with 8 elements, we will find all ordered pairs of natural numbers, whose product is 8. 

Thus, all possible ordered pairs are (1, 8), (8, 1), (4, 2), (2, 4) 

Hence, possible orders are 1 × 8, 8 ×1, 4 × 2, 2 × 4 







Reprint 2026-27 

MATRICES         39 

##### **3.3  Types of Matrices** 

In this section, we shall discuss different types of matrices. 

###### (i) **Column matrix** 

A matrix is said to be a _column matrix_ if it has only one column. 



In general, A = [ _aij_ ] _m_ × 1 is a column matrix of order _m_ × 1. 

- (ii) **Row matrix** 

A matrix is said to be a _row matrix_ if it has only one row. 



In general, B = [ _bij_ ] 1 × _n_ is a row matrix of order 1 × _n_ . 

###### (iii) **Square matrix** 

A matrix in which the number of rows are equal to the number of columns, is said to be a _square matrix_ . Thus an _m_ × _n_ matrix is said to be a square matrix if _m_ = _n_ and is known as a square matrix of order ‘ _n_ ’. 



In general, A = [ _aij_ ] _m_ × _m_ is a square matrix of order _m_ . 

<mark>A</mark><sup>**<mark>Note</mark>**If A = [</sup><sup>_aij_] is a square matrix of order</sup><sup>_n_, then elements (entries)</sup><sup>_a_11,</sup><sup>_a_22</sup><sup>_, ..._,</sup><sup>_ann_</sup> 



Then the elements of the diagonal of A are 1, 4, 6. 

Reprint 2026-27 

40 MATHEMATICS 

###### (iv) **Diagonal matrix** 

A square matrix B = [ _bij_ ] _m_ × _m_ is said to be a _diagonal matrix_ if all its non diagonal elements are zero, that is a matrix B = [ _bij_ ] _m_ × _m_ is said to be a diagonal matrix if _bij_ = 0, when _i_ ≠ _j_ . 



of order 1, 2, 3, respectively. 

###### (v) **Scalar matrix** 

A diagonal matrix is said to be a _scalar matrix_ if its diagonal elements are equal, that is, a square matrix B = [ _bij_ ] _n_ × _n_ is said to be a scalar matrix if 



are scalar matrices of order 1, 2 and 3, respectively. 

###### (vi) **Identity matrix** 

A square matrix in which elements in the diagonal are all 1 and rest are all zero is called an _identity matrix_ . In other words, the square matrix A = [ _aij_ ] _n_ × _n_ is an 



We denote the identity matrix of order _n_ by I _n._ When order is clear from the context, we simply write it as I. 



respectively. 

Observe that a scalar matrix is an identity matrix when _k_ = 1. But every identity matrix is clearly a scalar matrix. 

Reprint 2026-27 

MATRICES         41 

###### (vii) **Zero matrix** 

A matrix is said to be _zero matrix_ or _null matrix_ if all its elements are zero. 



zero matrix by O. Its order will be clear from the context. 

###### **3.3.1** **_Equality of matrices_** 

**Definition 2** Two matrices A = [ _aij_ ] and B = [ _bij_ ] are said to be equal if 

- (i) they are of the same order 

- (ii) each element of A is equal to the corresponding element of B, that is _aij_ = _bij_ for all _i_ and _j_ . 



not equal matrices. Symbolically, if two matrices A and B are equal, we write A = B. 



Find the values of _a_ , _b_ , _c_ , _x_ , _y_ and _z_ . 

**Solution** As the given matrices are equal, therefore, their corresponding elements must be equal. Comparing the corresponding elements, we get 



Simplifying, we get 

_a_ = – 2, _b_ = – 7, _c_ = – 1, _x_ = – 3, _y_ = –5, _z_ = 2 

**Example 5** Find the values of _a_ , _b_ , _c_ , and _d_ from the following equation: 



Reprint 2026-27 

42 MATHEMATICS 

**Solution** By equality of two matrices, equating the corresponding elements, we get 



Solving these equations, we get 

_a_ = 1, _b_ = 2, _c_ = 3 and _d_ = 4 

##### **<mark>EXERCISE 3.1</mark>** 



(i) The order of the matrix, (ii) The number of elements, 

(iii) Write the elements _a_ 13, _a_ 21, _a_ 33, _a_ 24, _a_ 23. 

**2.** If a matrix has 24 elements, what are the possible orders it can have? What, if it has 13 elements? 

**3.** If a matrix has 18 elements, what are the possible orders it can have? What, if it has 5 elements? 

**4.** Construct a 2 × 2 matrix, A = [ _aij_ ], whose elements are given by: 



**5.** Construct a 3 × 4 matrix, whose elements are given by: 



**6.** Find the values of _x_ , _y_ and _z_ from the following equations: 



**7.** Find the value of _a_ , _b_ , _c_ and _d_ from the equation: 



Reprint 2026-27 

MATRICES         43 

**8.** A = [ _aij_ ] _m_ × _n\_ is a square matrix, if (A) _m_ < _n_ (B) _m_ > _n_ (C) _m_ = _n_ (D) None of these 





##### **3.4  Operations on Matrices** 

In this section, we shall introduce certain operations on matrices, namely, addition of matrices, multiplication of a matrix by a scalar, difference and multiplication of matrices. 

###### **3.4.1** **_Addition of matrices_** 

Suppose Fatima has two factories at places A and B. Each factory produces sport shoes for boys and girls in three different price categories labelled 1, 2 and 3. The quantities produced by each factory are represented as matrices given below: 

Suppose Fatima wants to know the total production of sport shoes in each price category. Then the total production 

In category 1 : for boys (80 + 90), for girls (60 + 50) 

In category 2 : for boys (75 + 70), for girls (65 + 55) 

In category 3 : for boys (90 + 75), for girls (85 + 75) 



Reprint 2026-27 

MATHEMATICS 

44 

This new matrix is the **sum** of the above two matrices. We observe that the sum of two matrices is a matrix obtained by adding the corresponding elements of the given matrices. Furthermore, the two matrices have to be of the same order. 



In general, if A = [ _aij_ ] and B = [ _bij_ ] are two matrices of the same order, say _m_ × _n_ . Then, the sum of the two matrices A and B is _defined_ as a matrix C = [ _cij_ ] _m_ × _n_ , where _cij_ = _aij_ + _bij_ , for all possible values of _i_ and _j_ . 



Since A, B are of the same order 2 × 3. Therefore, addition of A and B is defined and is given by 



### <mark>A</mark><sup>**<mark>Note</mark>**</sup> 

1. We emphasise that if A and B are not of the same order, then A + B is not 



2. We may observe that addition of matrices is an example of binary operation on the set of matrices of the same order. 

###### **3.4.2** **_Multiplication of a matrix by a scalar_** 

Now suppose that Fatima has doubled the production at a factory A in all categories (refer to 3.4.1). 

Reprint 2026-27 

MATRICES         45 

Previously quantities (in standard units) produced by factory A  were 

Revised quantities produced by factory A are as given below: 



This can be represented in the matrix form as 

the new matrix is obtained by multiplying each element of the previous matrix by 2. 

In general, we may define _multiplication of a matrix_ by a scalar as follows: if A = [ _aij_ ] _m_ × _n_ is a matrix and _k_ is a scalar, then _k_ A is another matrix which is obtained by multiplying each element of A by the scalar _k_ . 

In other words, _k_ A = _k_ [ _aij_ ] _m_ × _n_ = [ _k_ ( _aij_ )] _m_ × _n_ , that is, ( _i_ , _j_ )<sup>th</sup> element of _k_ A is _kaij_ for all possible values of _i_ and _j_ . 



**Negative of a matrix** The negative of a matrix is denoted by – A. We define –A = (– 1) A. 

Reprint 2026-27 

46 MATHEMATICS 

For example, let 





**Difference of matrices** If A = [ _aij_ ], B = [ _bij_ ] are two matrices of the same order, say _m_ × _n_ , then difference A – B is defined as a matrix D = [ _dij_ ], where _dij_ = _aij_ – _bij_ , for all value of _i_ and _j_ . In other words, D = A – B = A + (–1) B, that is sum of the matrix A and the matrix – B. 



**Solution** We have 



###### **3.4.3** **_Properties of matrix addition_** 

The addition of matrices satisfy the following properties: 

- (i) **Commutative Law** If A = [ _aij_ ], B = [ _bij_ ] are matrices of the same order, say _m_ × _n_ , then A + B = B + A. Now A + B = [ _a_ ] + [ _b_ ] = [ _a_ + _b_ ] _ij ij ij ij_ 

- = [ _bij_ + _aij_ ] (addition of numbers is commutative) = ([ _bij_ ] + [ _aij_ ]) = B + A 

- (ii) **Associative Law** For any three matrices A = [ _aij_ ], B = [ _bij_ ], C = [ _cij_ ] of the same order, say _m_ × _n_ , (A + B) + C = A + (B + C). 



Reprint 2026-27 

MATRICES         47 

- (iii) **Existence of additive identity** Let A = [ _aij_ ] be an _m_ × _n_ matrix and O be an _m_ × _n_ zero matrix, then A + O = O + A = A. In other words, O is the additive identity for matrix addition. 

- (iv) **The existence of additive inverse** Let A = [ _aij_ ] _m_ × _n_ be any matrix, then we have another matrix as – A = [– _aij_ ] _m_ × _n_ such that A + (– A) = (– A) + A= O. So – A is the additive inverse of A or negative of A. 

###### **3.4.4** **_Properties of scalar multiplication of a matrix_** 

If A = [ _aij_ ] and B = [ _bij_ ] be two matrices of the same order, say _m_ × _n_ , and _k_ and _l_ are scalars, then 

- (i) _k_ (A +B) = _k_ A + _k_ B, (ii) ( _k_ + _l_ )A = _k_ A + _l_ A 

- (ii) _k_ (A + B) = _k_ ([ _aij_ ] + [ _bij_ ]) 









2A + 3X = 5B. **Solution** We have 2A + 3X = 5B 

or 2A + 3X – 2A = 5B – 2A or 2A – 2A + 3X = 5B – 2A (Matrix addition is commutative) or O + 3X = 5B – 2A (– 2A is the additive inverse of 2A) or 3X = 5B – 2A (O is the additive identity) 1 or X = 3<sup>(5B – 2A)</sup> 



Reprint 2026-27 

MATHEMATICS 

48 



**Example 10** Find the values of _x_ and _y_ from the following equation: 



**Solution** We have 



Reprint 2026-27 

MATRICES         49 



**Example 11** Two farmers Ramkishan and Gurcharan Singh cultivates only three varieties of rice namely Basmati, Permal and Naura. The sale (in Rupees) of these varieties of rice by both the farmers in the month of September and October are given by the following matrices A and B. 

- (i) Find the combined sales in September and October for each farmer in each variety. 

- (ii) Find the decrease in sales from September to October. 

- (iii) If both farmers receive 2%  profit on gross sales, compute the profit for each farmer and for each variety sold in October. 

###### **Solution** 

- (i) Combined sales in September and October for each farmer in each variety is given by 





Reprint 2026-27 

50 MATHEMATICS 

- (ii) Change in sales from September to October is given by 











Thus, in October Ramkishan receives ` 100, ` 200 and ` 120 as profit in the sale of  each variety of rice, respectively, and Grucharan Singh receives profit of ` 400, ` 200 and ` 200 in the sale of each variety of rice, respectively. 

###### **3.4.5** **_Multiplication of matrices_** 

Suppose Meera and Nadeem are two friends. Meera wants to buy 2 pens and 5 story books, while Nadeem needs 8 pens and 10 story books. They both go to a shop to enquire about the rates which are quoted as follows: 

Pen – ` 5 each, story book – ` 50 each. 

How much money does each need to spend? Clearly, Meera needs ` (5 × 2 + 50 × 5) that is ` 260, while Nadeem needs (8 × 5 + 50 × 10) `, that is ` 540. In terms of matrix representation, we can write the above information as follows: 

###### **Requirements Prices per piece (in Rupees) Money needed (in Rupees)** 



Suppose that they enquire about the rates from another shop, quoted as follows: 

pen – ` 4 each,  story book – ` 40 each. 

Now, the money required by Meera and Nadeem to make purchases will be respectively ` (4 × 2 + 40 × 5) = ` 208 and ` (8 × 4 + 10 × 40) = ` 432 

Reprint 2026-27 

MATRICES         51 



Now, the information in both the cases can be combined and expressed in terms of matrices as follows: 

**Requirements Prices per piece (in Rupees) Money needed (in Rupees)** 



The above is an example of multiplication of matrices. We observe that, for multiplication of two matrices A and B, the number of columns in A should be equal to the number of rows in B. Furthermore for getting the elements of the product matrix, we take rows of A and columns of B, multiply them element-wise and take the sum. Formally, we define multiplication of matrices as follows: 

The _product_ of two matrices A and B is _defined_ if the number of columns of A is equal to the number of rows of B. Let A = [ _aij_ ] be an _m_ × _n_ matrix and B = [ _bjk_ ] be an _n_ × _p_ matrix. Then the product of the matrices A and B is the matrix C of order _m_ × _p_ . To get the ( _i_ , _k_ )<sup>th</sup> element _cik_ of the matrix C, we take the _i_<sup>th</sup> row of A and _k_<sup>th</sup> column of B, multiply them elementwise and take the sum of all these products. In other words, if A = [ _aij_ ] _m_ × _n_ , B = [ _bjk_ ] _n_ × _p_ , then the _i_<sup>th</sup> row of A is [ _ai_ 1 _ai_ 2 ... _ain_ ] and the _k_<sup>th</sup> column of 



The matrix C = [ _cik_ ] _m_ × _p_ is the product of A and B. 



Reprint 2026-27 

52 MATHEMATICS 



entry is the sum of the products across some row of C with the corresponding entries down some column of D. These four computations are 





**Solution** The matrix A has 2 columns which is equal to the number of rows of B. Hence AB is defined. Now 





Reprint 2026-27 

MATRICES         53 

**_Remark_** If AB is defined, then BA need not be defined. In the above example, AB is defined but BA is not defined because B has 3 column while A has only 2 (and not 3) rows. If A, B are, respectively _m_ × _n_ , _k_ × _l_ matrices, then both AB and BA are defined **if and only if** _n_ = _k_ and _l_ = _m_ . In particular, if both A and B are square matrices of the same order, then both AB and BA are defined. 

###### **Non-commutativity of multiplication of matrices** 

Now, we shall see by an example that even if AB and BA are both defined, it is not necessary that AB = BA. 



AB ≠ BA. 

**Solution** Since A is a 2 × 3 matrix and B is 3 × 2 matrix. Hence AB and BA are both defined and are matrices of order 2 × 2 and 3 × 3, respectively. Note that 



Clearly AB ≠ BA 

In the above example both AB and BA are of different order and so AB ≠ BA. But one may think that perhaps AB and BA could be the same if they were of the same order. But it is not so, here we give an example to show that even if AB and BA are of same order they may not be same. 



Thus matrix multiplication is not commutative. 

Reprint 2026-27 

MATHEMATICS 

54 

<mark>A</mark><sup>**<mark>Note</mark>**This does not mean that AB ≠ BA for every pair of matrices A, B for</sup> which AB and BA, are defined. For instance, 



Observe that multiplication of diagonal matrices of same order will be commutative. 

###### **Zero matrix as the product of two non zero matrices** 

We know that, for real numbers _a_ , _b_ if _ab_ = 0, then either _a_ = 0 or _b_ = 0. This need not be true for matrices, we will observe this through an example. 



Thus, if the product of two matrices is a zero matrix, it is not necessary that one of the matrices is a zero matrix. 

###### **3.4.6** **_Properties of multiplication of matrices_** 

The multiplication of matrices possesses the following properties, which we state without proof. 

1. **The associative law** For any three matrices A, B and C. We have (AB) C = A (BC), whenever both sides of the equality are defined. 

2. **The distributive law** For three matrices A, B and C. 

   - (i) A (B+C) = AB + AC 

(ii) (A+B) C = AC + BC, whenever both sides of equality are defined. 

3. **The existence of multiplicative identity** For every square matrix A, there exist an identity matrix of same order such that IA = AI = A. 

Now, we shall verify these properties by examples. 



A(BC), (AB)C and show that (AB)C = A(BC). 

Reprint 2026-27 

MATRICES         55 





<!-- Start of picture text -->
− −<br>(AB) (C) = ⎢⎢⎢−11 1518⎥⎥⎥ ⎣⎡⎢12 02 −32 − 41⎦⎤⎥ = ⎢⎢⎢−+11+ 3630 −+22 + 00 −−33 − 3630 − 44 ++1815⎥⎥⎥<br>⎣ ⎦ ⎣ ⎦<br>⎡4 4 4 −7 ⎤<br>= ⎢35 −2 −39 22⎥<br>⎢ ⎥<br>⎢31 2 −27 11⎥<br>⎣ ⎦<br>⎡ 1 3⎤ ⎡ 1 + 6 2 + 0 3 − 6 −+4 3⎤<br>Now BC = ⎢⎢⎢−01 42⎥⎥⎥ ⎡⎣⎢12 02 −32 −41⎥⎤⎦ = ⎢⎢⎢−+01+ 84 −+02 + 00 −−03− 48 04 ++ 24⎥⎥⎥<br>⎣ ⎦ ⎣ ⎦<br>⎡7 2 −3 −1 ⎤<br>= ⎢4 0 −4 2 ⎥<br>⎢ ⎥<br>⎢7 −2 −11 8 ⎥<br>⎣ ⎦<br>⎡1 1 −1 ⎤ ⎡7 2 −3 −1 ⎤<br>Therefore A(BC) = ⎢⎢2 0 3 ⎥⎥ ⎢⎢4 0 −4 2 ⎥⎥<br>⎢3 −1 2 ⎥ ⎢7 −2 −11 8 ⎥<br>⎣ ⎦⎣ ⎦<br>⎡ 7 + 4 − 7 2 + 0 + 2 −−3 4 + 11 −+1 2 − 8 ⎤<br>= ⎢⎢14 + 0 + 21 4 + 0 − 6 −+6 0 − 33 −+2 0 + 24⎥⎥<br>⎢21− 4 + 14 6 + 0 − 4 −+9 4 − 22 −−3 2 + 16 ⎥<br>⎣ ⎦<br><!-- End of picture text -->

Reprint 2026-27 

56 MATHEMATICS 





<!-- Start of picture text -->
⎡ 0 7 8 ⎤<br>Solution Now,  A+B = ⎢⎢−5 0 10⎥⎥<br>⎢ 8 − 6 0 ⎥<br>⎣ ⎦<br>⎡ 0 7 8 ⎤⎡ 2 ⎤ ⎡ 0 −14 + 24 ⎤ ⎡10⎤<br>So (A + B) C = ⎢⎢−5 0 10⎥⎢⎥⎢−2 ⎥⎥ = ⎢⎢−10 + 0 + 30 ⎥⎥ = ⎢⎢20⎥⎥<br>⎢ 8 − 6 0 ⎥⎢ 3 ⎥ ⎢ 16 +12 + 0 ⎥ ⎢28⎥<br>⎣ ⎦⎣ ⎦ ⎣ ⎦ ⎣ ⎦<br>⎡ 0 6 7⎤⎡ 2 ⎤ ⎡ 0 −12 + 21 ⎤ ⎡ 9 ⎤<br>Further AC = ⎢⎢−6 0 8⎥⎢⎥⎢−2 ⎥⎥ = ⎢⎢−12 + 0 + 24 ⎥⎥ = ⎢⎢12⎥⎥<br>⎢ 7 − 8 0⎥⎢ 3 ⎥ ⎢ 14 + 16 + 0 ⎥ ⎢30⎥<br>⎣ ⎦⎣ ⎦ ⎣ ⎦ ⎣ ⎦<br>⎡0 1 1⎤⎡ 2 ⎤ ⎡0 − 2 + 3⎤ ⎡ 1 ⎤<br>⎢1 0 2⎥⎢−2 ⎥ = ⎢2 + 0 + 6⎥ = ⎢ 8 ⎥<br>and BC = ⎢ ⎥⎢ ⎥ ⎢ ⎥ ⎢ ⎥<br>⎢1 2 0⎥⎢ 3 ⎥ ⎢2 − 4 + 0⎥ ⎢− 2 ⎥<br>⎣ ⎦⎣ ⎦ ⎣ ⎦ ⎣ ⎦<br>⎡9 ⎤ ⎡ 1 ⎤ ⎡10⎤<br>So AC + BC = ⎢⎢12⎥⎥ + ⎢⎢ 8 ⎥⎥ = ⎢⎢20⎥⎥<br>⎢30⎥ ⎢−2 ⎥ ⎢28⎥<br>⎣ ⎦ ⎣ ⎦ ⎣ ⎦<br>Clearly, (A + B) C = AC + BC<br>⎡1 2 3⎤<br>Example 18  If  A = ⎢⎢3 −2 1⎥⎥ , then show that A 3  – 23A – 40 I = O<br>⎢4 2 1⎥<br>⎣ ⎦<br>1 2 3 1 2 3 19 4 8<br><!-- End of picture text -->

Reprint 2026-27 

MATRICES         57 



**Example 19** In a legislative assembly election, a political group hired a public relations firm to promote its candidate in three ways: telephone, house calls, and letters. The cost per contact (in paise) is given in matrix A as 



The number of contacts of each type made in two cities X and Y is given by 

Telephone Housecall Letter ⎡1000 500 5000 ⎤ →X B = ⎢ . Find the total amount spent by the group in the two ⎣3000 1000 10,000⎥→⎦ Y 

cities X and Y. 

Reprint 2026-27 

58 MATHEMATICS 

**Solution** We have 



So the total amount spent by the group in the two cities is 340,000 paise and 720,000 paise, i.e., ` 3400 and ` 7200, respectively. 



Reprint 2026-27 

MATRICES         59 







Reprint 2026-27 

60 MATHEMATICS 





<!-- Start of picture text -->
⎡5 −1⎤⎡2 1⎤ ⎡2 1⎤⎡5 −1⎤<br>(i) ⎢ ⎥⎢ ⎥ ≠ ⎢ ⎥⎢ ⎥<br>⎣6 7⎦⎣3 4⎦ ⎣3 4⎦⎣6 7⎦<br>⎡1 2 3⎤⎡−1 1 0⎤ ⎡−1 1 0⎤⎡1 2 3⎤<br>(ii) ⎢⎢0 1 0⎥⎢⎥⎢ 0 −1 1⎥⎥ ≠ ⎢⎢ 0 −1 1⎥⎢⎥⎢0 1 0⎥⎥<br>⎢1 1 0⎥⎢ 2 3 4⎥ ⎢ 2 3 4⎥⎢1 1 0⎥<br>⎣ ⎦⎣ ⎦ ⎣ ⎦⎣ ⎦<br>⎡2 0 1⎤<br>⎢ ⎥<br>15. Find A 2  – 5A + 6I, if  A = ⎢2 1 3⎥<br>⎢1 −1 0⎥<br>⎣ ⎦<br>⎡1 0 2⎤<br>⎢ ⎥<br>16. If  A 0 2 1 , prove that A 3  – 6A 2  + 7A + 2I = 0<br>= ⎢ ⎥<br>⎢2 0 3⎥<br>⎣ ⎦<br>⎡3 −2⎤ ⎡1 0⎤<br>17. If  A = ⎢⎣4 −2⎥⎦ and I= ⎢⎣0 1⎥⎦ , find  k  so that A 2  =  k A – 2I<br>⎡⎢ 0 − tan α ⎤⎥<br>2<br>18. If  A = ⎢ ⎥  and I is the identity matrix of order 2, show that<br>⎢ α ⎥<br>tan 0<br>⎢⎣ 2 ⎥⎦<br>⎡cos α −sin α⎤<br>I + A = (I – A)  ⎢ ⎥<br>⎣sin α cos α⎦<br>19. A trust fund has ` 30,000 that must be invested in two different types of bonds.<br><!-- End of picture text -->

Reprint 2026-27 

MATRICES         61 

**20.** The bookshop of a particular school has 10 dozen chemistry books, 8 dozen physics books, 10 dozen economics books. Their selling prices are ` 80, ` 60 and ` 40 each respectively. Find the total amount the bookshop will receive from selling all the books using matrix algebra. 

Assume X, Y, Z, W and P are matrices of order 2 × _n_ , 3 × _k_ , 2 × _p_ , _n_ × 3 and _p_ × _k_ , respectively. Choose the correct answer in Exercises 21 and 22. 

**21.** The restriction on _n_ , _k_ and _p_ so that PY + WY will be defined are: 

   - (A) _k_ = 3, _p_ = _n_ (B) _k_ is arbitrary, _p_ = 2 

   - (C) _p_ is arbitrary, _k_ = 3 (D) _k_ = 2, _p_ = 3 

**22.** If _n_ = _p_ , then the order of the matrix 7X – 5Z is: 

   - (A) _p_ × 2 (B) 2 × _n_ (C) _n_ × 3 (D) _p_ × _n_ 

##### **3.5.  Transpose of a Matrix** 

In this section, we shall learn about transpose of a matrix and special types of matrices such as symmetric and skew symmetric matrices. 

**Definition 3** If A = [ _aij_ ] be an _m_ × _n_ matrix, then the matrix obtained by interchanging the rows and columns of A is called the _transpose_ of A. Transpose of the matrix A is denoted by A′ or (A<sup>T</sup> ). In other words, if A = [ _aij_ ] _m_ × _n_ , then A′ = [ _aji_ ] _n_ × _m_ . For example, 



###### **_3.5.1  Properties of transpose of the matrices_** 

We now state the following properties of transpose of matrices without proof. These may be verified by taking suitable examples. 

For any matrices A and B of suitable orders, we have 



(iii) ( _k_ B)′ = _k_ B′, where _k_ is any constant. 

Reprint 2026-27 

62 MATHEMATICS 

###### **Solution** 

(i) We have 





<!-- Start of picture text -->
⎡3 3 2⎤ ′ ⎢ ⎥ ′ ′ ⎡3 3 2⎤<br>A = ⎢ ⎥ ⇒ A = ⎢ 3 2⎥ ⇒ (A ) = ⎢ ⎥ = A<br>⎣4 2 0 ⎦ ⎢⎣ 2 0⎥⎦ ⎣4 2 0 ⎦<br>Thus (A′)′ = A<br>(ii) We have<br>⎡ 3 2⎤ ⎡2 −1 2⎤ ⎡5 3 −1 4⎤<br>A =  ⎢ 3 ⎥ ,  B = ⎢ ⎥ ⇒ A + B = ⎢ ⎥<br>⎣4 2 0⎦ ⎣1 2 4 ⎦ ⎣5 4 4 ⎦<br>⎡ 5 5⎤<br>⎢ ⎥<br>Therefore (A + B)′ = ⎢ 3 −1 4⎥<br>⎢⎣ 4 4⎥⎦<br>⎡ 3 4⎤ ⎡ 2 1⎤<br>Now A′ = ⎢⎢ 3 2⎥⎥ , B′ = ⎢⎢−1 2⎥⎥ ,<br>⎢ 2 0⎥ ⎢ 2 4⎥<br>⎣ ⎦ ⎣ ⎦<br>⎡ 5 5⎤<br>So A′ + B′ = ⎢⎢ 3 −1 4⎥⎥<br>⎢⎣ 4 4⎥⎦<br>Thus (A + B)′ = A′ + B′<br>(iii) We have<br>⎡ −1 2⎤ ⎡2 k − k 2 k ⎤<br>k B  = k ⎢ 2 ⎥ = ⎢ ⎥<br>⎣1 2 4 ⎦ ⎣ k 2 k 4 k ⎦<br>⎡2 k k ⎤ ⎡ 2 1⎤<br>′ ⎢− k 2 k ⎥ = k ⎢−1 2⎥ = k B′<br><!-- End of picture text -->



Reprint 2026-27 

MATRICES         63 



##### **3.6  Symmetric and Skew Symmetric Matrices** 

**Definition 4** A square matrix A = [ _aij_ ] is said to be _symmetric_ if A′ = A, that is, [ _aij_ ] = [ _aji_ ] for all possible values of _i_ and _j_ . 



**Definition 5** A square matrix A = [ _aij_ ] is said to be _skew symmetric_ matrix if A′ = – A, that is _aji_ = – _aij_ for all possible values of _i_ and _j_ . Now, if we put _i_ = _j_ , we have _a_ = – _a_ . Therefore 2 _a_ = 0 or _a_ = 0 for all _i_ ’s. _ii ii ii ii_ 

This means that all the diagonal elements of a skew symmetric matrix are zero. 

Reprint 2026-27 

64 MATHEMATICS 



Now, we are going to prove some results of symmetric and skew-symmetric matrices. 

**Theorem 1** For any square matrix A with real number entries, A + A′ is a symmetric matrix and A – A′ is a skew symmetric matrix. **Proof** Let B = A + A′, then 



**Theorem 2** Any square matrix can be expressed as the sum of a symmetric and a skew symmetric matrix. 

**Proof** Let A be a square matrix, then we can write 



From the Theorem 1, we know that (A + A′) is a symmetric matrix and (A – A′) is 

a skew symmetric matrix. Since for any matrix A, ( _k_ A)′ = _k_ A′, it follows that 1 (A + A )′ 2 

Reprint 2026-27 

MATRICES         65 

1 − ′ is symmetric matrix and (A A ) is skew symmetric matrix. Thus, any square 2 matrix can be expressed as the sum of a symmetric and a skew symmetric matrix. 



skew symmetric matrix. 

**Solution** Here 



Reprint 2026-27 

66 MATHEMATICS 



Thus, B is represented as the sum of a symmetric and a skew symmetric matrix. 

##### **<mark>EXERCISE 3.3</mark>** 

**1.** Find the transpose of each of the following matrices: 



Reprint 2026-27 

MATRICES         67 



**5.** For the matrices A and B, verify that (AB)′ = B′A′, where 















**10.** Express the following matrices as the sum of a symmetric and a skew symmetric matrix: 

Reprint 2026-27 

MATHEMATICS 

68 



Choose the correct answer in the Exercises 11 and 12. 

**11.** If A, B are symmetric matrices of same order, then AB – BA is a 

   - (A) Skew symmetric matrix (B) Symmetric matrix 



##### **3.7  Invertible Matrices** 

**Definition 6** If A is a square matrix of order _m_ , and if there exists another square matrix B of the same order _m_ , such that AB = BA = I, then B is called the _inverse_ matrix of A and it is denoted by A<sup>– 1</sup> . In that case A is said to be invertible. 



words B = A<sup>– 1</sup> and A is inverse of B, i.e., A = B<sup>–1</sup> 

Reprint 2026-27 

MATRICES         69 

### <mark>A</mark><sup>**<mark>Note</mark>**</sup> 

1. A rectangular matrix does not possess inverse matrix, since for products BA and AB to be defined and to be equal, it is necessary that matrices A and B should be square matrices of the same order. 

2. If B is the inverse of A, then A is also the inverse of B. 

**Theorem 3** (Uniqueness of inverse) Inverse of a square matrix, if it exists, is unique. **Proof** Let A = [ _aij_ ] be a square matrix of order _m_ . If possible, let B and C be two inverses of A. We shall show that B = C. 

Since B is the inverse of A 



Since C is also the inverse of A 



Thus B = BI = B (AC) = (BA) C = IC = C 

**Theorem 4** If A and B are invertible matrices of the same order, then (AB)<sup>–1</sup> = B<sup>–1</sup> A<sup>–1</sup> . **Proof** From the definition of inverse of a matrix, we have 



or A<sup>–1</sup> (AB) (AB)<sup>–1</sup> = A<sup>–1</sup> I (Pre multiplying both sides by A<sup>–1</sup> ) or (A<sup>–1</sup> A) B (AB)<sup>–1</sup> = A<sup>–1</sup> (Since A<sup>–1</sup> I = A<sup>–1</sup> ) or IB (AB)<sup>–1</sup> = A<sup>–1</sup> or B (AB)<sup>–1</sup> = A<sup>–1</sup> or B<sup>–1</sup> B (AB)<sup>–1</sup> = B<sup>–1</sup> A<sup>–1</sup> or I (AB)<sup>–1</sup> = B<sup>–1</sup> A<sup>–1</sup> Hence (AB)<sup>–1</sup> = B<sup>–1</sup> A<sup>–1</sup> 

##### **<mark>EXERCISE 3.4</mark>** 

**1.** Matrices A and B will be inverse of each other only if 

- (A) AB = BA (B) AB = BA = 0 

- (C) AB = 0, BA = I (D) AB = BA = I 

Reprint 2026-27 

70 MATHEMATICS 

##### **_Miscellaneous Examples_** 



**Solution** We shall prove the result by using principle of mathematical induction. 

We have 



Therefore, the result is true for _n_ = 1. Let the result be true for _n_ = _k_ . So 



Now, we prove that the result holds for _n_ = _k_ +1 

Now 



Therefore, the result is true for _n_ = _k_ + 1. Thus by principle of mathematical induction, 

we have A _n_ = ⎢⎡⎣−cossin _nn_ θθ cossin _nn_ θθ⎤⎥⎦ , holds for all natural numbers. 

**Example 24** If A and B are symmetric matrices of the same order, then show that AB is symmetric if and only if A and B commute, that is AB = BA. 

**Solution** Since A and B are both symmetric matrices, therefore A′ = A and B′ = B. 

Reprint 2026-27 

MATRICES         71 

Let AB be symmetric, then (AB)′ = AB But (AB)′ = B′A′= BA (Why?) Therefore BA = AB Conversely, if AB = BA, then we shall show that AB is symmetric. Now (AB)′ = B′A′ = B A (as A and B are symmetric) = AB 

Hence AB is symmetric. 



CD – AB = O. 

**Solution** Since A, B, C are all square matrices of order 2, and CD – AB is well defined, D must be a square matrix of order 2. 



Solving (1) and (2), we get _a_ = –191, _c_ = 77. Solving (3) and (4), we get _b_ = – 110, _d_ = 44. 

Reprint 2026-27 

MATHEMATICS 

72 

Therefore 



##### **_Miscellaneous Exercise on Chapter 3_** 

**1.** If A and B are symmetric matrices, prove that AB – BA is a skew symmetric matrix. 

**2.** Show that the matrix B′AB is symmetric or skew symmetric according as A is symmetric or skew symmetric. 







**7.** A manufacturer produces three products _x_ , _y_ , _z_ which he sells in two markets. Annual sales are indicated below: 

|**Market**||**Products**||
|---|---|---|---|
|I|10,000|2,000|18,000|
|II|6,000|20,000|8,000|



Reprint 2026-27 

MATRICES         73 

- (a) If unit sale prices of _x_ , _y_ and _z_ are ` 2.50, ` 1.50 and ` 1.00, respectively, find the total revenue in each market with the help of matrix algebra. 

- (b) If the unit costs of the above three commodities are ` 2.00, ` 1.00 and 50 paise respectively. Find the gross profit. 



Choose the correct answer in the following questions: 



**10.** If the matrix A is both symmetric and skew symmetric, then 

   - (A) A is a diagonal matrix (B) A is a zero matrix 

   - (C) A is a square matrix (D) None of these 

**11.** If A is square matrix such that A<sup>2</sup> = A, then (I + A)³ – 7 A is equal to 

   - (A) A (B) I – A (C) I (D) 3A 

##### **_Summary_** 

- ®<sup>A matrix is an ordered rectangular array of numbers or functions.</sup> 

- ®<sup>A matrix having</sup><sup>_m_rows and</sup><sup>_n_columns is called a matrix of order</sup><sup>_m_×</sup><sup>_n_.</sup> 

- ®<sup>[</sup><sup>_a_</sup> _ij_<sup>]</sup> _m_ × 1<sup>is a column matrix.</sup> 

- ®<sup>[</sup><sup>_a_</sup> _ij_<sup>]</sup> 1 × _n_<sup>is a row matrix.</sup> 

- ®<sup>An</sup><sup>_m_×</sup><sup>_n_matrix is a square matrix if</sup><sup>_m_=</sup><sup>_n_.</sup> 

- ®<sup>A = [</sup><sup>_a_</sup> _ij_<sup>]</sup> _m_ × _m_<sup>is a diagonal matrix if</sup><sup>_a_</sup> _ij_<sup>= 0, when</sup><sup>_i_≠</sup><sup>_j_.</sup> 

- ®<sup>A = [</sup><sup>_a_</sup> _ij_<sup>]</sup> _n_ × _n_<sup>is a scalar matrix if</sup><sup>_a_</sup> _ij_<sup>= 0, when</sup><sup>_i_≠</sup><sup>_j_,</sup><sup>_a_</sup> _ij_<sup>=</sup><sup>_k_, (</sup><sup>_k_is some</sup> constant), when _i_ = _j_ . 

- ®<sup>A = [</sup><sup>_a_</sup> _ij_<sup>]</sup> _n_ × _n_<sup>is  an identity matrix, if</sup><sup>_a_</sup> _ij_<sup>= 1, when</sup><sup>_i_=</sup><sup>_j_,</sup><sup>_a_</sup> _ij_<sup>= 0, when</sup><sup>_i_≠</sup><sup>_j_.</sup> 

- ®<sup>A zero matrix has all its elements as zero.</sup> 

- ®<sup>A = [</sup><sup>_a_</sup> _ij_<sup>]= [</sup><sup>_b_</sup> _ij_<sup>] = B if (i) A and B are of same order, (ii)</sup><sup>_a_</sup> _ij_<sup>=</sup><sup>_b_</sup> _ij_<sup>for all</sup> possible values of _i_ and _j_ . 

Reprint 2026-27 

74 MATHEMATICS 

- ®<sup>_k_A =</sup><sup>_k_[</sup><sup>_a_</sup> _ij_<sup>]</sup> _m_ × _n_<sup>= [</sup><sup>_k_(</sup><sup>_a_</sup> _ij_<sup>)]</sup> _m_ × _n_ 

- ®<sup>– A = (–1)A</sup> 

- ®<sup>A – B = A + (–1) B</sup> 

- ®<sup>A + B = B + A</sup> 

- ®<sup>(A + B) + C = A + (B + C), where A, B and C are of same order.</sup> 

- ®<sup>_k_(A + B) =</sup><sup>_k_A +</sup><sup>_k_B, where A and B are of same order,</sup><sup>_k_is constant.</sup> 

- ®<sup>(</sup><sup>_k_+</sup><sup>_l_) A =</sup><sup>_k_A +</sup><sup>_l_A, where</sup><sup>_k_and</sup><sup>_l_are constant.</sup> 

- ®<sup>(</sup><sup>_k_+</sup><sup>_l_) A =</sup><sup>_k_A +</sup><sup>_l_A, where</sup><sup>_k_and</sup><sup>_l_are constant.</sup> _n c a b_ 

- ®<sup>If A = [</sup><sup>_a_</sup> _ij_<sup>]</sup> _m_ × _n_<sup>and B = [</sup><sup>_b_</sup> _jk_<sup>]</sup> _n_ × _p_<sup>, then AB = C = [</sup><sup>_c_</sup> _ik_<sup>]</sup> _m_ × _p_<sup>, where      =</sup> _ik_ ∑ _j_ = 1 _ij jk_ ® (i) A(BC) = (AB)C,  (ii)   A(B + C) = AB + AC,  (iii)   (A + B)C = AC + BC 

- ®<sup>If A = [</sup><sup>_a_</sup> _ij_<sup>]</sup> _m_ × _n_<sup>, then A′ or AT = [</sup><sup>_a_</sup> _ji_<sup>]</sup> _n_ × _m_ 

- ® (i) (A′)′ = A,  (ii)   ( _k_ A)′ = _k_ A′,  (iii)   (A + B)′ = A′ + B′,  (iv)  (AB)′ = B′A′ 

- ®<sup>A is a symmetric matrix if A′ = A.</sup> 

- ®<sup>A is a skew symmetric matrix if A′ = –A.</sup> 

- ®<sup>Any square matrix can be represented as the sum of a symmetric and a</sup> skew symmetric matrix. 

- ®<sup>If A and B are two square matrices such that AB = BA = I, then B is the</sup> inverse matrix of A and is denoted by A<sup>–1</sup> and A is the inverse of B. 

- ®<sup>Inverse of a square matrix, if it exists, is unique.</sup> 



<!-- Start of picture text -->
— —<br>v<br><!-- End of picture text -->

Reprint 2026-27 

MATRICES         75 

#### **NOTES** 



Reprint 2026-27 

