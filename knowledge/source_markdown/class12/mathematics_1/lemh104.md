76 MATHEMATICS 



# **Chapter 4** 



<!-- Start of picture text -->
DETERMINANTS<br><!-- End of picture text -->

v **_All Mathematical truths are relative and conditional. — C.P. STEINMETZ_** v 

## **4.1  Introduction** 

In the previous chapter, we have studied about matrices and algebra of matrices. We have also learnt that a system of algebraic equations can be expressed in the form of matrices. This means, a system of linear equations like 



system of equations has a unique solution or not, is determined by the number _a_ 1 _b_ 2 – _a_ 2 _b_ 1. (Recall that if 

_a_ <u>1</u> _b_ <u>1</u> ≠ or, _a_ 1 _b_ 2 – _a_ 2 _b_ 1 ≠ 0,  then the system of linear _a_ 2 _b_ 2 equations has a unique solution). The number _a_ 1 _b_ 2 – _a_ 2 _b_ 1 



**P.S. Laplace (1749-1827)** 

which determines uniqueness of solution is associated with the matrix A = ⎢⎡ _a_ 1 _b_ 1 ⎤⎥ ⎣ _a_ 2 _b_ 2 ⎦ 

and is called the determinant of A or det A. Determinants have wide applications in Engineering, Science, Economics, Social Science, etc. 

In this chapter, we shall study determinants up to order three only with real entries. Also, we will study various properties of determinants, minors, cofactors and applications of determinants in finding the area of a triangle, adjoint and inverse of a square matrix, consistency and inconsistency of system of linear equations and solution of linear equations in two or three variables using inverse of a matrix. 

## **4.2  Determinant** 

To every square matrix A = [ _aij_ ] of order _n_ , we can associate a number (real or complex) called determinant of the square matrix A, where _aij_ = ( _i_ , _j_ )<sup>th</sup> element of A. 

Reprint 2026-27 

DETERMINANTS     77 

This may be thought of as a function which associates each square matrix with a unique number (real or complex). If M is the set of square matrices, K is the set of numbers (real or complex) and _f_ : M → K is defined by _f_ (A) = _k_ , where A ∈ M and _k_ ∈ K, then _f_ (A) is called the determinant of A. It is also denoted by |A| or det A or ∆. 



### **_Remarks_** 

(i) For matrix A, |A| is read as determinant of A and not modulus of A. (ii) Only square matrices have determinants. 

**4.2.1** **_Determinant of a matrix of order one_** 

Let A = [ _a_ ] be the matrix of order 1, then determinant of A is defined to be equal to _a_ 

**4.2.2** **_Determinant of a matrix of order two_** 



then the determinant of A is defined as: 





**Solution** We have 



### **4.2.3** **_Determinant of a matrix of order_ 3 × 3** 

Determinant of a matrix of order three can be determined by expressing it in terms of second order determinants. This is known as expansion of a determinant along a row (or a column). There are six ways of expanding a determinant of order 

Reprint 2026-27 

MATHEMATICS 

78 

3 corresponding to each of three rows (R1, R2 and R3) and three columns (C1, C2 and C3) giving the same value as shown below. 

Consider the determinant of square matrix A = [ _aij_ ]3 × 3 

i.e., 



### **Expansion along first Row (R1)** 

**Step 1** Multiply first element _a_ 11 of R1 by (–1)<sup>(1 + 1)</sup> [(–1)<sup>sum of suffixes in</sup><sup>_a_11</sup> ] and with the second order determinant obtained by deleting the elements of first row (R1) and first column (C1) of | A | as _a_ 11 lies in R1 and C1, 

i.e., 



**Step 2** Multiply 2nd element _a_ 12 of R1 by (–1)<sup>1 + 2</sup> [(–1)<sup>sum of suffixes in</sup><sup>_a_</sup> 12] and the second order determinant obtained by deleting elements of first row (R1) and 2nd column (C2) of | A | as _a_ 12 lies in R1 and C2, 

i.e., 



**Step 3** Multiply third element _a_ 13 of R1 by (–1)<sup>1 + 3</sup> [(–1)<sup>sum of suffixes in</sup><sup>_a_13</sup> ] and the second order determinant obtained by deleting elements of first row (R1) and third column (C3) of | A | as _a_ 13 lies in R1 and C3, 

i.e., 



**Step 4** Now the expansion of determinant of A, that is, | A | written as sum of all three terms obtained in steps 1, 2 and 3 above is given by 



or 



Reprint 2026-27 

DETERMINANTS     79 

= _a a a_ – _a a a_ – _a a a_ + _a a a_ + _a a a_ 11 22 33 11 32 23 12 21 33 12 31 23 13 21 32 – _a_ 13 _a_ 31 _a_ 22 ... (1) 

<mark>A</mark><sup>**<mark>Note</mark>**We shall apply all four steps together.</sup> 

**Expansion along second row** ( **R2** ) 



Expanding along R2, we get 





**Expansion along first Column (C1)** 



By expanding along C1, we get 



Reprint 2026-27 

80 MATHEMATICS 

| A | = _a_ 11 _a_ 22 _a_ 33 – _a_ 11 _a_ 23 _a_ 32 – _a_ 21 _a_ 12 _a_ 33 + _a_ 21 _a_ 13 _a_ 32 + _a_ 31 _a_ 12 _a_ 23 – _a a a_ 31 13 22 = _a a a_ – _a a a_ – _a a a_ + _a a a_ + _a a a_ 11 22 33 11 23 32 12 21 33 12 23 31 13 21 32 – _a_ 13 _a_ 31 _a_ 22 ... (3) Clearly, values of |A| in (1), (2) and (3) are equal. It is left as an exercise to the reader to verify that the values of |A| by expanding along R3, C2 and C3 are equal to the value of |A| obtained in (1), (2) or (3). 

Hence, expanding a determinant along any row or column gives same value. 

### **_Remarks_** 

- (i) For easier calculations, we shall expand the determinant along that row or column which contains maximum number of zeros. 

- (ii) While expanding, instead of multiplying by (–1)<sup>_i_+</sup><sup>_j_</sup> , we can multiply by +1 or –1 according as ( _i_ + _j_ ) is even or odd. 



Observe that, |A| = 4(– 2) = 2<sup>2</sup> |B| or |A| = 2<sup>_n_</sup> |B|, where _n_ = 2 is the order of square matrices A and B. 

In general, if A = _k_ B where A and B are square matrices of order _n_ , then | A| = _k_<sup>_n_</sup> | B |, where _n_ = 1, 2, 3 



**Solution** Note that in the third column, two entries are zero. So expanding along third column (C3), we get 



**Example 4** Evaluate ∆ = 



Reprint 2026-27 

DETERMINANTS     81 

**Solution** Expanding along R1, we get 



= 0 – sin α (0 – sin β cos α) – cos α (sin α sin β – 0) 

= sin α sin β cos α – cos α sin α sin β = 0 





## **<mark>EXERCISE 4.1</mark>** 

Evaluate the determinants in Exercises 1 and 2. 



**5.** Evaluate the determinants 



Reprint 2026-27 

82 MATHEMATICS 



## **4.3  Area of a Triangle** 

In earlier classes, we have studied that the area of a triangle whose vertices are 

1 ( _x_ 1, _y_ 1), ( _x_ 2, _y_ 2) and ( _x_ 3, _y_ 3), is given by the expression 2<sup>[</sup><sup>_x_1(</sup><sup>_y_2–</sup><sup>_y_3) +</sup><sup>_x_2 (</sup><sup>_y_3–</sup><sup>_y_1) +</sup> _x_ 3 ( _y_ 1– _y_ 2)]. Now this expression can be written in the form of a determinant as 



### **_Remarks_** 

- (i) Since area is a positive quantity, we always take the absolute value of the determinant in (1). 

- (ii) If area is given, use both positive and negative values of the determinant for calculation. 

- (iii) The area of the triangle formed by three collinear points is zero. 

- **Example 6** Find the area of the triangle whose vertices are (3, 8), (– 4, 2) and (5, 1). **Solution** The area of triangle is given by 



Reprint 2026-27 

DETERMINANTS     83 



**Example 7** Find the equation of the line joining A(1, 3) and B (0, 0) using determinants and find _k_ if D( _k,_ 0) is a point such that area of triangle ABD is 3sq units. 

**Solution** Let P ( _x, y_ ) be any point on AB. Then, area of triangle ABP is zero (Why?). So 

This gives 



which is the equation of required line AB. Also, since the area of the triangle ABD is 3 sq. units, we have 





## **<mark>EXERCISE 4.2</mark>** 

**1.** Find area of the triangle with vertices at the point given in each of the following : (i) (1, 0), (6, 0), (4, 3) (ii) (2, 7), (1, 1), (10, 8) 

(iii) (–2, –3), (3, 2), (–1, –8) 

**2.** Show that points 

   - A ( _a, b + c_ ), B ( _b, c + a_ ), C ( _c, a + b_ ) are collinear. 

**3.** Find values of _k_ if area of triangle is 4 sq. units and vertices are (i) ( _k_ , 0), (4, 0), (0, 2) (ii) (–2, 0), (0, 4), (0, _k_ ) 

**4.** (i) Find equation of line joining (1, 2) and (3, 6) using determinants. (ii) Find equation of line joining (3, 1) and (9, 3) using determinants. 

**5.** If area of triangle is 35 sq units with vertices (2, – 6), (5, 4) and ( _k_ , 4). Then _k_ is (A) 12 (B) –2 (C) –12, –2 (D) 12, –2 

Reprint 2026-27 

84 MATHEMATICS 

## **4.4  Minors and Cofactors** 

In this section, we will learn to write the expansion of a determinant in compact form using minors and cofactors. 

**Definition 1** Minor of an element _aij_ of a determinant is the determinant obtained by deleting its _i_ th row and _j_ th column in which element _aij_ lies. Minor of an element _aij_ is denoted by M _ij_ . 

**_Remark_** Minor of an element of a determinant of order _n_ ( _n_ ≥ 2) is a determinant of order _n_ – 1. 



**Solution** Since 6 lies in the second row and third column, its minor M23 is given by 



**Definition 2** Cofactor of an element _aij_ , denoted by A _ij_ is defined by A _ij_ = (–1)<sup>_i_+</sup><sup>_j_</sup> M _ij_ , where M _ij_ is minor of _aij_ . 



**Solution** Minor of the element _a_ is M _ij ij_ Here _a_ = 1. So M = Minor of _a_ = 3 11 11 11 

M = Minor of the element _a_ = 4 12 12 M = Minor of the element _a_ = –2 21 21 M = Minor of the element _a_ = 1 22 22 Now, cofactor of _a_ is A . So _ij ij_ A11 = (–1)<sup>1 + 1</sup> M11 = (–1)<sup>2</sup> (3) = 3 A12 = (–1)<sup>1 + 2</sup> M12 = (–1)<sup>3</sup> (4) = – 4 A21 = (–1)<sup>2 + 1</sup> M21 = (–1)<sup>3</sup> (–2) = 2 A22 = (–1)<sup>2 + 2</sup> M22 = (–1)<sup>4</sup> (1) = 1 

Reprint 2026-27 

DETERMINANTS     85 

**Example 10** Find minors and cofactors of the elements _a_ 11, _a_ 21 in the determinant 



**Solution** By definition of minors and cofactors, we have 



Cofactor of _a_ 11 = A11 = (–1)<sup>1+1</sup> M11 = _a_ 22 _a_ 33 – _a_ 23 _a_ 32 



Cofactor of _a_ 21 = A21 = (–1)<sup>2+1</sup> M21 = (–1) ( _a_ 12 _a_ 33 – _a_ 13 _a_ 32) = – _a_ 12 _a_ 33 + _a_ 13 _a_ 32 

**_Remark_** Expanding the determinant ∆, in Example 21, along R1, we have 



= _a_ 11 A11 + _a_ 12 A12 + _a_ 13 A13, where A _ij_ is cofactor of _aij_ 

= sum of product of elements of R1 with their corresponding cofactors 

Similarly, ∆ can be calculated by other five ways of expansion that is along R2, R3, C1, C2 and C3. 

Hence ∆ = sum of the product of elements of any row (or column) with their corresponding cofactors. 

<mark>A</mark><sup>**<mark>Note</mark>**If elements of a row (or column) are multiplied with cofactors of any</sup> other row (or column), then their sum is zero. For example, 



Similarly, we can try for other rows and columns. 

Reprint 2026-27 

86 MATHEMATICS 

**Example 11** Find minors and cofactors of the elements of the determinant 





<!-- Start of picture text -->
0 4<br>Solution  We have M11 =  5 – 7  = 0 –20 = –20;  A11 = (–1) 1+1  (–20) = –20<br>6 4<br>M12 =  1 – 7  = – 42 – 4 = – 46;  A12 = (–1) 1+2  (– 46) = 46<br>6 0<br>M13 =  1 5  = 30 – 0 = 30;  A13 = (–1) 1+3  (30) = 30<br>– 3 5<br>M21 =  5 – 7  = 21 – 25 = – 4;  A21 = (–1) 2+1  (– 4) = 4<br>2 5<br>M22 =  1 – 7  = –14 – 5 = –19;  A22 = (–1) 2+2  (–19) = –19<br>2 – 3<br>M23 =  1 5  = 10 + 3 = 13;  A23 = (–1) 2+3  (13) = –13<br>– 3 5<br>M31 =  0 4  = –12 – 0 = –12;  A31 = (–1) 3+1  (–12) = –12<br>2 5<br>M32 =  6 4  = 8 – 30 = –22;  A32 = (–1) 3+2  (–22) = 22<br>2 – 3<br>and M33 =  6 0  = 0 + 18 = 18;  A33 = (–1) 3+3  (18) = 18<br>Now a 11 = 2,  a 12 = –3,  a 13 = 5;  A31 = –12, A32 = 22, A33 = 18<br><!-- End of picture text -->



Reprint 2026-27 

DETERMINANTS     87 

## **<mark>EXERCISE 4.3</mark>** 

Write Minors and Cofactors of the elements of following determinants: 







## **4.5 Adjoint and Inverse of a Matrix** 

In the previous chapter, we have studied inverse of a matrix. In this section, we shall discuss the condition for existence of inverse of a matrix. 

To find inverse of a matrix A, i.e., A<sup>–1</sup> we shall first define adjoint of a matrix. 

### **4.5.1** **_Adjoint of a matrix_** 

**Definition 3** The adjoint of a square matrix A = [ _aij_ ] _n_ × _n_ is defined as the transpose of the matrix [A _ij_ ] _n_ × _n_ , where A _ij_ is the cofactor of the element _aij_ . Adjoint of the matrix A is denoted by _adj_ A. 

Let 



Reprint 2026-27 

88 MATHEMATICS 



**Solution** We have  A11 = 4, A12 = –1, A21 = –3, A22 = 2 

Hence 



**_Remark_** For a square matrix of order 2, given by 



The _adj_ A can also be obtained by interchanging _a_ 11 and _a_ 22 and by changing signs of _a_ 12 and _a_ 21, i.e., 

We state the following theorem without proof. 

**Theorem 1** If A be any given square matrix of order _n_ , then 



where I is the identity matrix of order _n_ 

### **Verification** 



Since sum of product of elements of a row (or a column) with corresponding cofactors is equal to |A| and otherwise zero, we have 

Reprint 2026-27 

DETERMINANTS     89 



Similarly, we can show  ( _adj_ A) A = A I 

Hence A ( _adj_ A) = ( _adj_ A) A = A I 

**Definition 4** A square matrix A is said to be singular if A = 0. 



For example, the determinant of matrix A = 

Hence A is a singular matrix. 

**Definition 5** A square matrix A is said to be non-singular if A ≠ 0 



Hence A is a nonsingular matrix 

We state the following theorems without proof. 

**Theorem 2** If A and B are nonsingular matrices of the same order, then AB and BA are also nonsingular matrices of the same order. 

**Theorem 3** The determinant of the product of matrices is equal to product of their respective determinants, that is, AB = A B , where A and B are square matrices of the same order 



Writing determinants of matrices on both sides, we have 



Reprint 2026-27 

MATHEMATICS 

90 



**Theorem 4** A square matrix A is invertible if and only if A is nonsingular matrix. **Proof** Let A be invertible matrix of order _n_ and I be the identity matrix of order _n_ . Then, there exists a square matrix B of order _n_ such that AB = BA = I 

Now AB = I. So AB = I or A B = 1 (since I =1, AB = A B ) This gives A ≠ 0. Hence A is nonsingular. 

Conversely, let A be nonsingular. Then A ≠ 0 





**Solution** We have A = 1 (16 – 9) –3 (4 – 3) + 3 (3 – 4) = 1 ≠ 0 



Reprint 2026-27 

DETERMINANTS     91 





Further, A = –11 ≠ 0 and B = 1 ≠ 0. Therefore, A<sup>–1</sup> and B<sup>–1</sup> both exist and are given by 



Hence (AB)<sup>–1</sup> = B<sup>–1</sup> A<sup>–1</sup> 

Reprint 2026-27 

92 MATHEMATICS 

⎡ 2 3 ⎤ **Example 15** Show that the matrix A = ⎣<sup>⎢</sup> 1 2 ⎦<sup>⎥satisfies the equation A2 – 4A + I= O,</sup> where I is 2 × 2 identity matrix and O is 2 × 2 zero matrix. Using this equation, find A<sup>–1</sup> . 



## **<mark>EXERCISE 4.4</mark>** 

Find adjoint of each of the matrices in Exercises 1 and 2. 



Verify A ( _adj_ A) = ( _adj_ A) A = |A| I in Exercises 3 and 4 



Find the inverse of each of the matrices (if it exists) given in Exercises 5 to 11. 



Reprint 2026-27 

DETERMINANTS     93 



Show that  A<sup>3</sup> – 6A<sup>2</sup> + 5A + 11 I = O. Hence, find A<sup>–1</sup> . 



Verify that A<sup>3</sup> – 6A<sup>2</sup> + 9A – 4I = O and hence find A<sup>–1</sup> 



**18.** If A is an invertible matrix of order 2, then det (A<sup>–1</sup> ) is equal to 



## **4.6  Applications of Determinants and Matrices** 

In this section, we shall discuss application of determinants and matrices for solving the system of linear equations in two or three variables and for checking the consistency of the system of linear equations. 

Reprint 2026-27 

94 MATHEMATICS 

**Consistent system** A system of equations is said to be _consistent_ if its solution (one or more) exists. 

**Inconsistent system** A system of equations is said to be _inconsistent_ if its solution does not exist. 

<mark>A</mark><sup>**<mark>Note</mark>**In this chapter, we restrict ourselves to the system of linear equations</sup> having unique solutions only. 

**4.6.1** **_Solution of system of linear equations using inverse of a matrix_** Let us express the system of linear equations as matrix equations and solve them using inverse of the coefficient matrix. 

Consider the system of equations 



Then, the system of equations can be written as, AX = B, i.e., 



**Case I** If A is a nonsingular matrix, then its inverse exists. Now 



This matrix equation provides unique solution for the given system of equations as inverse of a matrix is unique. This method of solving system of equations is known as Matrix Method. 

**Case II** If A is a singular matrix, then |A| = 0. 

In this case, we calculate ( _adj_ A) B. 

If ( _adj_ A) B ≠ O, (O being zero matrix), then solution does not exist and the system of equations is called inconsistent. 

Reprint 2026-27 

DETERMINANTS     95 

If ( _adj_ A) B = O, then system may be either consistent or inconsistent according as the system have either infinitely many solutions or no solution. **Example 16** Solve the system of equations 



**Solution** The system of equations can be written in the form AX = B, where 



Now, A = –11 ≠ 0, Hence, A is nonsingular matrix and so has a unique solution. 

Note that 

Therefore 

i.e. 

Hence 



**Example 17** Solve the following system of equations by matrix method. 3 _x_ – 2 _y_ + 3 _z_ = 8 



**Solution** The system of equations can be written in the form AX = B, where 



We see that 



Hence, A is nonsingular and so its inverse exists. Now 



Reprint 2026-27 

96 MATHEMATICS 



**Example 18** The sum of three numbers is 6. If we multiply third number by 3 and add second number to it, we get 11. By adding first and third numbers, we get double of the second number. Represent it algebraically and find the numbers using matrix method. 

**Solution** Let first, second and third numbers be denoted by _x_ , _y_ and _z_ , respectively. Then, according to given conditions, we have 



_x_ + _z_ = 2 _y_ or _x_ – 2 _y_ + _z_ = 0 

This system can be written as A X = B, where 





Reprint 2026-27 

DETERMINANTS     97 



## **<mark>EXERCISE 4.5</mark>** 



Reprint 2026-27 

98 MATHEMATICS 



**16.** The cost of 4 kg onion, 3 kg wheat and 2 kg rice is ` 60. The cost of 2 kg onion, 4 kg wheat and 6 kg rice is ` 90. The cost of 6 kg onion 2 kg wheat and 3 kg rice is ` 70. Find cost of each item per kg by matrix method. 





Reprint 2026-27 

DETERMINANTS     99 

or 

### Hence 



## **_Miscellaneous Exercises on Chapter 4_** 



Reprint 2026-27 

100 MATHEMATICS 

Using properties  of determinants in Exercises 11 to 15, prove that: 

**7.** Solve the system of equations 



Choose the correct answer in Exercise 17 to 19. 







(C) Det (A) ∈ (2, 4) (D) Det (A) ∈ [2, 4] 

Reprint 2026-27 

DETERMINANTS     101 

## **_Summary_** 

- ®<sup>Determinant of a matrix A = [</sup><sup>_a_</sup> 11<sup>]</sup> 1×1<sup>is given by |</sup><sup>_a_</sup> 11<sup>| =</sup><sup>_a_</sup> 11 



### **For any square matrix A, the |A| satisfy following properties.** 

- ®<sup>Area of a triangle with vertices (</sup><sup>_x_</sup> 1<sup>,</sup><sup>_y_</sup> 1<sup>), (</sup><sup>_x_</sup> 2<sup>,</sup><sup>_y_</sup> 2<sup>) and (</sup><sup>_x_</sup> 3<sup>,</sup><sup>_y_</sup> 3<sup>) is given by</sup> 



- ®<sup>Minor of an element</sup><sup>_a_</sup> _ij_<sup>of the determinant of matrix A is the determinant</sup> 

- obtained by deleting _i_<sup>th</sup> row and _j_<sup>_th_</sup> column and denoted by M _ij_ . 

- ®<sup>Cofactor of</sup><sup>_a_M</sup> _ij_<sup>of given by A</sup> _ij_<sup>= (– 1)</sup><sup>_i_+</sup><sup>_j_</sup> _ij_ 

- ®<sup>Value of determinant of a matrix A is obtained by sum of product of elements</sup> of a row (or a column) with corresponding cofactors. For example, 



- ®<sup>If elements of one row (or column) are multiplied with cofactors of elements</sup> of any other row (or column), then their sum is zero. For example, _a_ 11 A21 + _a_ 12 A + _a_ A = 0 22 13 23 

Reprint 2026-27 

102 MATHEMATICS 



- ®<sup>A (</sup><sup>_adj_A) = (</sup><sup>_adj_A) A = |A| I, where A is square matrix of order</sup><sup>_n_.</sup> 

- ®<sup>A square matrix A is said to be singular or non-singular according as</sup> |A| = 0 or |A| ≠ 0. 

- ®<sup>If AB = BA = I, where B is square matrix, then B is called inverse of A.</sup> Also A<sup>–1</sup> = B or B<sup>–1</sup> = A and hence (A<sup>–1</sup> )<sup>–1</sup> = A. 

®<sup>A square matrix A has inverse if and only if A is non-singular.</sup> 

–1 1 ® A = ( A) A<sup>_adj_</sup> 

®<sup>If</sup> _a_ 1 _x_ + _b_ 1 _y_ + _c_ 1 _z_ = _d_ 1 _a_ 2 _x_ + _b_ 2 _y_ + _c_ 2 _z_ = _d_ 2 _a_ 3 _x_ + _b_ 3 _y_ + _c_ 3 _z_ = _d_ 3, 

then these equations can be written as A X = B, where 



®<sup>Unique solution of equation AX = B is given by X = A–1 B, where</sup> A ≠ 0 _._ 

- ®<sup>A system of equation is consistent or inconsistent according as its solution</sup> exists or not. 

- ®<sup>For a square matrix A in matrix equation AX = B</sup> 

   - (i) |A| ≠ 0, there exists unique solution 

   - (ii) |A| = 0 and ( _adj_ A) B ≠ 0, then there exists no solution 

(iii) |A| = 0 and ( _adj_ A) B = 0, then system may or may not be consistent. 

Reprint 2026-27 

DETERMINANTS     103 

## **_Historical Note_** 

The Chinese method of representing the coefficients of the unknowns of several linear equations by using rods on a calculating board naturally led to the discovery of simple method of elimination. The arrangement of rods was precisely that of the numbers in a determinant. The Chinese, therefore, early developed the idea of subtracting columns and rows as in simplification of a determinant _Mikami, China_ , _pp_ 30, 93. 

Seki Kowa, the greatest of the Japanese Mathematicians of seventeenth century in his work ‘ _Kai Fukudai no Ho_ ’ in 1683 showed that he had the idea of determinants and of their expansion. But he used this device only in eliminating a quantity from two equations and not directly in the solution of a set of simultaneous linear equations. T. Hayashi, “ _The Fakudoi and Determinants in Japanese Mathematics_ ,” in the proc. of the Tokyo Math. Soc., V. 

Vendermonde was the first to recognise determinants as independent functions. He may be called the formal founder. Laplace (1772), gave general method of expanding a determinant in terms of its complementary minors. In 1773 Lagrange treated determinants of the second and third orders and used them for purpose other than the solution of equations. In 1801, Gauss used determinants in his theory of numbers. 

The next great contributor was Jacques - Philippe - Marie Binet, (1812) who stated the theorem relating to the product of two matrices of _m_ -columns and _n_ - rows, which for the special case of _m_ = _n_ reduces to the multiplication theorem. 

Also on the same day, Cauchy (1812) presented one on the same subject. He used the word ‘determinant’ in its present sense. He gave the proof of multiplication theorem more satisfactory than Binet’s. 

The greatest contributor to the theory was Carl Gustav Jacob Jacobi, after this the word determinant received its final acceptance. 

Reprint 2026-27 

